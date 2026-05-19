export const createCompletionHandler = ({
  groupData,
  currentScenarioIndex,
  completedScenario,
  isPreviewMode,
  scenario,
  scenarioData,
  mergedConfig,
  apis,
  skipButtonsRef,
  isLoadingScenarioRef,
  currentLoadingGroupRef,
  cleanupInteractionListeners,
  cleanupInteractionBlockers,
  setIsComplete,
  setCompletedScenario,
  setCurrentScenarioIndex,
  isNaturalCompletionRef,
  lastKnownPageRef,
  hasSeenHighlightRef,
  hasOnGoingMission,
  triggerMissionEvent,
}: any) => {
  const handleCompletion = async (
    options: any,
    isSkipped: boolean = false,
    elementNotFound: boolean = false,
    anyValidIndex: boolean = true
  ): Promise<void> => {
    cleanupInteractionListeners?.();
    cleanupInteractionBlockers?.();

    isLoadingScenarioRef.current = false;
    currentLoadingGroupRef.current = null;

    options?.driver?.destroy();
    skipButtonsRef.current?.forEach((btn: HTMLElement) => btn.remove());
    skipButtonsRef.current = [];

    const shouldCountAsCompleted =
      !isSkipped && (!elementNotFound || (mergedConfig.skipMissing && anyValidIndex));

    setIsComplete(true);
  };

  return handleCompletion;
};
