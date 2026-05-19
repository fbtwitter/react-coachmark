export const createNextButtonHandlers = () => {
  const updateNextButtonState = (isLoading: boolean) => {
    const nextBtn = document.querySelector(
      ".driver-popover-next-btn"
    ) as HTMLButtonElement | null;
    if (!nextBtn) return;

    if (isLoading) {
      nextBtn.disabled = true;
      nextBtn.style.opacity = "0.7";
      nextBtn.style.cursor = "not-allowed";

      if (!nextBtn.dataset.originalContent) {
        nextBtn.dataset.originalContent = nextBtn.innerHTML;
      }

      nextBtn.innerHTML = `
        <span style="display: flex; align-items: center; gap: 8px;">
          <svg width="16" height="16" viewBox="0 0 16 16" style="animation: spin 1s linear infinite;">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="28">
              <animateTransform attributeName="transform" type="rotate" from="0 8 8" to="360 8 8" dur="1s" repeatCount="indefinite"/>
            </circle>
          </svg>
        </span>
      `;
    } else {
      nextBtn.disabled = false;
      nextBtn.style.opacity = "1";
      nextBtn.style.cursor = "pointer";

      if (nextBtn.dataset.originalContent) {
        nextBtn.innerHTML = nextBtn.dataset.originalContent;
        delete nextBtn.dataset.originalContent;
      }
    }
  };

  return { updateNextButtonState };
};
