import { useCallback, useRef, useEffect } from "react";

interface UseScenarioLoaderOptions {
  groupData?: any;
  currentScenarioIndex?: number;
  apiClient?: any;
  analytics?: any;
  logger?: any;
  domUtils?: any;
  onGroupComplete?: (groupData: any, completed: string[]) => void;
  onStepNext?: (index: number, data: any) => void;
  [key: string]: any;
}

export const useScenarioLoader = (options: UseScenarioLoaderOptions) => {
  const { groupData, currentScenarioIndex = 0, onGroupComplete, onStepNext } = options;

  const isLoadingRef = useRef(false);

  const loadScenario = useCallback(async () => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;

    try {
      if (!groupData || !groupData.group_scenario || groupData.group_scenario.length === 0) {
        isLoadingRef.current = false;
        return;
      }
    } catch (error) {
      console.error("ScenarioLoader", `Error: ${(error as Error)?.message}`);
    } finally {
      isLoadingRef.current = false;
    }
  }, [groupData, onGroupComplete, onStepNext]);

  useEffect(() => {
    loadScenario();
  }, [loadScenario]);

  return {
    loadScenario,
  };
};
