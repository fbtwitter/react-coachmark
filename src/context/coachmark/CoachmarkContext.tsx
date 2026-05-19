import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
// @ts-ignore - driver.js doesn't have type definitions
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import {
  CoachmarkProviderProps,
  CoachmarkContextValue,
  CoachmarkGroup,
  TriggerCoachmarkOptions,
} from "../../types/index";
import { defaultLogger, noopAnalytics } from "../../adapters/defaults";
import { prepareCoachmark, cleanupDriverDOM, mapStepsToDriver } from "./CoachmarkUtils";
import { CLEANUP_DELAYS, DEFAULT_CONFIG } from "./constants";

export const CoachmarkContext = createContext<CoachmarkContextValue | undefined>(
  undefined
);

const FAQ_PREFIX = "FAQ_PRIORITY_";
const MAX_QUEUE_SIZE = 10;

export const CoachmarkProvider = ({
  children,
  apiClient,
  domUtils,
  analytics = noopAnalytics,
  logger = defaultLogger,
  onGroupStart,
  onGroupComplete,
  onGroupSkip,
  onStepNext,
  renderOverlay,
}: CoachmarkProviderProps) => {
  const driverRef = useRef<any>(null);
  const skipButtonsRef = useRef<HTMLButtonElement[]>([]);
  const interactionListenersRef = useRef<Map<string, () => void>>(new Map());
  const interactionBlockersRef = useRef<Map<string, HTMLElement>>(new Map());
  const isProcessingNextRef = useRef(false);
  const isLoadingScenarioRef = useRef(false);
  const currentLoadingGroupRef = useRef<string | null>(null);

  const queueRef = useRef<any[]>([]);
  const currentRunningGroupRef = useRef<string | null>(null);
  const isProcessingQueueRef = useRef(false);
  const interruptedItemRef = useRef<any>(null);
  const isNaturalCompletionRef = useRef(false);

  const [groupData, setGroupData] = useState<CoachmarkGroup | null>(null);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [completedScenario, setCompletedScenario] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayMetadata, setOverlayMetadata] = useState<Record<string, unknown>>({});

  const isGroupIdInQueueOrRunning = useCallback((groupId: string): boolean => {
    if (currentRunningGroupRef.current === groupId) {
      return true;
    }
    if (interruptedItemRef.current?.groupId === groupId) {
      return true;
    }
    return queueRef.current.some((item) => item.groupId === groupId);
  }, []);

  const storeInterruptedItem = useCallback(() => {
    const currentGroupId = currentRunningGroupRef.current;
    if (!currentGroupId) return;

    const isCurrentFAQ = String(currentGroupId).startsWith(FAQ_PREFIX);

    if (!isCurrentFAQ && groupData) {
      interruptedItemRef.current = {
        coachmarkId: groupData.id,
        groupId: String(currentGroupId),
        preview: isPreviewMode,
        metadata: groupData.metadata || {},
      };
    } else if (isCurrentFAQ) {
      interruptedItemRef.current = null;
    }
  }, [groupData, isPreviewMode]);

  const processNextInQueue = useCallback(async () => {
    if (isProcessingQueueRef.current) return;

    if (queueRef.current.length === 0 && interruptedItemRef.current) {
      const itemToResume = interruptedItemRef.current;
      interruptedItemRef.current = null;
      isProcessingQueueRef.current = true;

      logger.info("Queue", `Resuming: ${itemToResume.groupId}`);

      try {
        currentRunningGroupRef.current = itemToResume.groupId;
        await executeCoachmark(itemToResume);
      } catch (err) {
        logger.error("Queue", `Resume error: ${(err as Error).message}`);
        setError(err as Error);
        currentRunningGroupRef.current = null;
      } finally {
        isProcessingQueueRef.current = false;
      }
      return;
    }

    if (queueRef.current.length === 0) return;

    isProcessingQueueRef.current = true;
    const nextItem = queueRef.current.shift();

    if (!nextItem) return;

    logger.info("Queue", `Processing: ${nextItem.groupId}`);

    try {
      currentRunningGroupRef.current = nextItem.groupId;
      await executeCoachmark(nextItem);
    } catch (err) {
      logger.error("Queue", `Process error: ${(err as Error).message}`);
      setError(err as Error);
      currentRunningGroupRef.current = null;
    } finally {
      isProcessingQueueRef.current = false;
    }
  }, [logger]);

  const executeCoachmark = useCallback(
    async (queueItem: any) => {
      const { coachmarkId, preview, metadata, faq_title, isFAQ, groupId } =
        queueItem;
      const isPreview = preview || isPreviewMode;

      try {
        if (isPreview) setIsPreviewMode(true);

        const res = isPreview
          ? await apiClient.getPreview({ coachmarkId })
          : await apiClient.getDetail({ coachmarkId });

        if (!res?.data) {
          logger.error("Fetch", `No data for ${coachmarkId}`);
          setIsPreviewMode(false);
          currentRunningGroupRef.current = null;
          setTimeout(
            () => processNextInQueue(),
            CLEANUP_DELAYS.queueProcessing
          );
          return;
        }

        const groupDetail = res.data;

        if (!groupDetail.group_scenario?.length) {
          logger.error("Fetch", `No scenarios in ${coachmarkId}`);
          setError(new Error("No scenarios"));
          setIsPreviewMode(false);
          currentRunningGroupRef.current = null;
          setTimeout(
            () => processNextInQueue(),
            CLEANUP_DELAYS.queueProcessing
          );
          return;
        }

        logger.info("Coachmark", `Group loaded successfully`, {
          coachmark_id: coachmarkId,
          total_scenarios: groupDetail.group_scenario.length,
        });

        const enrichedGroupDetail: CoachmarkGroup = {
          ...groupDetail,
          group_id: groupId,
          isFAQ: isFAQ || !!faq_title,
          faq_title: faq_title,
          metadata: metadata || {},
        };

        setGroupData(enrichedGroupDetail);
        setCurrentScenarioIndex(0);
        setIsComplete(false);
        setError(null);
        setCompletedScenario([]);

        if (!isPreview) {
          const trackingProps = {
            ...prepareCoachmark(enrichedGroupDetail, isPreview),
            total_scenarios: groupDetail.group_scenario.length,
            page: window.location.pathname,
          };

          analytics.track("coachmark_group_started", trackingProps);

          if (isFAQ || faq_title) {
            analytics.track("click_start_coachmark", {
              topic_name: faq_title,
              group_id: enrichedGroupDetail.group_id,
              group_name: enrichedGroupDetail.group_name,
            });
          }

          onGroupStart?.(enrichedGroupDetail);
        }

        // Initialize and start the driver tour
        setLoading(true);
        try {
          const firstScenario = enrichedGroupDetail.group_scenario[0];
          if (firstScenario?.steps && firstScenario.steps.length > 0) {
            const driverSteps = mapStepsToDriver(firstScenario.steps);

            if (driverRef.current) {
              driverRef.current.destroy();
            }

            const driverInstance = driver({
              ...DEFAULT_CONFIG,
              steps: driverSteps,
              onDestroyed: () => {
                isNaturalCompletionRef.current = true;
                setIsComplete(true);
                setLoading(false);
                currentRunningGroupRef.current = null;
                setTimeout(() => processNextInQueue(), CLEANUP_DELAYS.queueProcessing);
              },
            });

            driverRef.current = driverInstance;
            driverInstance.drive();
            setLoading(false);
          }
        } catch (driverErr) {
          logger.error("Driver", `Failed to initialize: ${(driverErr as Error).message}`);
          setLoading(false);
        }
      } catch (err) {
        logger.error("Fetch", `Error: ${(err as Error).message}`);
        setError(err as Error);
        setIsPreviewMode(false);
        currentRunningGroupRef.current = null;
        setTimeout(() => processNextInQueue(), CLEANUP_DELAYS.queueProcessing);
      }
    },
    [apiClient, analytics, logger, isPreviewMode, processNextInQueue, onGroupStart, domUtils]
  );

  const addToQueue = useCallback(
    (queueItem: any) => {
      const { groupId, isFAQ } = queueItem;

      if (!isFAQ && isGroupIdInQueueOrRunning(groupId)) {
        logger.info("Coachmark Queue", `GroupId ${groupId} already queued/running`);
        return;
      }

      if (queueRef.current.length >= MAX_QUEUE_SIZE) {
        logger.warn("Coachmark Queue", `Queue full (${MAX_QUEUE_SIZE})`);
        const oldestNonFAQIndex = queueRef.current.findIndex((item) => !item.isFAQ);
        if (oldestNonFAQIndex !== -1) {
          queueRef.current.splice(oldestNonFAQIndex, 1);
        } else {
          queueRef.current.shift();
        }
      }

      if (isFAQ) {
        queueRef.current.unshift(queueItem);
        logger.info("Queue", `FAQ: ${groupId}`);

        if (currentRunningGroupRef.current) {
          storeInterruptedItem();
          setIsComplete(true);
          setLoading(false);
          setTimeout(() => processNextInQueue(), CLEANUP_DELAYS.faqInterrupt);
        }
      } else {
        queueRef.current.push(queueItem);
        logger.info("Coachmark Queue", `Added to back: ${groupId}`);
      }
    },
    [isGroupIdInQueueOrRunning, storeInterruptedItem, processNextInQueue, logger]
  );

  const triggerCoachmark = useCallback(
    async (options: TriggerCoachmarkOptions) => {
      const { coachmarkId, preview = false, data = {}, faq_title = null, metadata = {} } = options;
      const isPreview = preview || isPreviewMode;
      const isFAQ = !data?.tsm_id && faq_title;

      if (isFAQ && !isPreview) {
        logger.info("Trigger", `FAQ: ${faq_title || coachmarkId}`);
      }

      const queueItem = {
        coachmarkId,
        groupId: isFAQ ? `${FAQ_PREFIX}${coachmarkId}` : String(coachmarkId),
        preview: isPreview,
        metadata,
        faq_title,
        isFAQ,
      };

      if (isPreview) {
        currentRunningGroupRef.current = queueItem.groupId;
        await executeCoachmark(queueItem);
        return;
      }

      addToQueue(queueItem);

      if (!currentRunningGroupRef.current) {
        await processNextInQueue();
      }
    },
    [isPreviewMode, addToQueue, processNextInQueue, executeCoachmark, logger]
  );

  const skipGroup = useCallback(() => {
    isNaturalCompletionRef.current = false;
    setIsComplete(true);
    driverRef.current?.destroy();

    currentLoadingGroupRef.current = null;
    isLoadingScenarioRef.current = false;

    const wasRunningGroupId = currentRunningGroupRef.current;
    currentRunningGroupRef.current = null;

    if (interruptedItemRef.current?.groupId === wasRunningGroupId) {
      interruptedItemRef.current = null;
    }

    if (groupData) {
      onGroupSkip?.(groupData);
    }

    cleanupDriverDOM(CLEANUP_DELAYS.driverDOM);

    setTimeout(() => processNextInQueue(), CLEANUP_DELAYS.queueProcessing);
  }, [groupData, processNextInQueue, onGroupSkip]);

  useEffect(() => {
    return () => {
      logger.info("Cleanup", "Provider unmounting");
      driverRef.current?.destroy();
      queueRef.current = [];
      currentRunningGroupRef.current = null;
      currentLoadingGroupRef.current = null;
      interruptedItemRef.current = null;
      isProcessingQueueRef.current = false;
      isLoadingScenarioRef.current = false;
      isProcessingNextRef.current = false;
    };
  }, [logger]);

  const value: CoachmarkContextValue = {
    loading,
    error,
    isComplete,
    isPreviewMode,
    setIsPreviewMode,
    groupData,
    currentScenario: groupData?.group_scenario?.[currentScenarioIndex],
    triggerCoachmark,
    skipGroup,
    driver: driverRef.current,
    queueLength: queueRef.current.length,
    currentRunningGroup: currentRunningGroupRef.current,
    hasInterruptedItem: !!interruptedItemRef.current,
  };

  return (
    <CoachmarkContext.Provider value={value}>
      {children}
      {renderOverlay && renderOverlay({
        isOpen: showOverlay,
        onContinue: () => setShowOverlay(false),
        onSkip: skipGroup,
        metadata: overlayMetadata,
      })}
    </CoachmarkContext.Provider>
  );
};
