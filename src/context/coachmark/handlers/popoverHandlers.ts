export const createPopoverHandler = ({
  mergedConfig,
  skipButtonsRef,
  handleCompletion,
  groupData,
  onShowReminderModal,
  hasOnGoingMission,
  scenarioData,
  currentScenarioIndex,
  isPreviewMode,
}: any) => {
  return (popover: any, options: any): void => {
    const footerButtons = popover.footerButtons;

    const existingSkip = footerButtons.querySelector(".driver-popover-skip-btn");
    if (existingSkip) existingSkip.remove();

    const currentStepIndex = options.driver.getActiveIndex();
    const totalSteps = options.driver.getConfig().steps.length;
    const isLastStep = currentStepIndex + 1 >= totalSteps;

    if (!isLastStep) {
      const skipBtn = document.createElement("button");
      skipBtn.textContent = mergedConfig.skipBtnText;
      skipBtn.id = "driver-popover-skip-btn";
      skipBtn.type = "button";

      skipBtn.onclick = () => {
        handleCompletion?.(options, true, false);
      };

      footerButtons.insertBefore(skipBtn, footerButtons.firstChild);
      skipButtonsRef.current?.push(skipBtn);
    }

    const nextBtn = footerButtons.querySelector(".driver-popover-next-btn");
    if (nextBtn) {
      nextBtn.innerHTML = isLastStep ? mergedConfig.doneBtnText : mergedConfig.nextBtnText;

      if (!isLastStep) {
        const iconSpan = document.createElement("span");
        iconSpan.style.marginLeft = "4px";
        iconSpan.style.marginRight = "-4px";
        iconSpan.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M5.52851 3.52858C5.78886 3.26823 6.21097 3.26823 6.47132 3.52858L10.4713 7.52858C10.7317 7.78892 10.7317 8.21103 10.4713 8.47138L6.47132 12.4714C6.21097 12.7317 5.78886 12.7317 5.52851 12.4714C5.26816 12.211 5.26816 11.7889 5.52851 11.5286L9.05711 7.99998L5.52851 4.47138C5.26816 4.21103 5.26816 3.78892 5.52851 3.52858Z" fill="white"/>
          </svg>
        `;
        nextBtn.appendChild(iconSpan);
        nextBtn.classList.add("coachmark-next-with-icon");
      }
    }
  };
};
