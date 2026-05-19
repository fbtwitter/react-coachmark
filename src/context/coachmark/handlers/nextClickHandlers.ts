export const createNextClickHandler = ({
  finalDriverSteps,
  groupData,
  currentScenarioIndex,
  isPreviewMode,
  scenarioData,
  mergedConfig,
  isProcessingNextRef,
  nextButtonHandlers,
  actionHandler,
  scrollElementIntoView,
  handleCompletion,
  hasOnGoingMission,
}: any) => {
  const onNextClick = async (element: any, step: any, options: any): Promise<void> => {
    if (isProcessingNextRef.current) return;
    isProcessingNextRef.current = true;

    try {
      nextButtonHandlers?.updateNextButtonState?.(true);

      const isLastStep = options.driver?.isLastStep?.();

      if (isLastStep) {
        handleCompletion?.(options, false);
        return;
      }

      options.driver?.moveNext?.();
    } catch (error) {
      console.error("NextStep", `Error: ${(error as Error)?.message}`);
      handleCompletion?.(options, true);
    } finally {
      isProcessingNextRef.current = false;
      nextButtonHandlers?.updateNextButtonState?.(false);
    }
  };

  return onNextClick;
};
