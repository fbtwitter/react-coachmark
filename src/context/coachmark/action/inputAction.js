import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
} from "../handlers/actionHandlers";

export const handleInputAction = async (
  config,
  driver,
  stepElement,
  nextElementValidation
) => {
  if (!config.value) {
    return { shouldComplete: false, success: false };
  }

  const baseConfig = parseBaseConfig(config, nextElementValidation);
  await executePreAction(baseConfig);

  const element = config.target
    ? document.querySelector(config.target)
    : stepElement;

  if (!element) {
    return { shouldComplete: false, success: false };
  }

  const isInput = element.tagName === "INPUT" || element.tagName === "TEXTAREA";
  const isContentEditable = element.isContentEditable;

  if (!isInput && !isContentEditable) {
    return { shouldComplete: false, success: false };
  }

  // Focus and insert value
  element.focus();

  if (isInput) {
    element.value = config.value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    element.textContent = config.value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // Dispatch custom event for React Hook Form integration
  if (config.dispatch_event !== false) {
    document.dispatchEvent(
      new CustomEvent("coachmark:insertText", {
        detail: {
          field: config.target_field || "message",
          value: config.value,
        },
      })
    );
  }

  // Press Enter to submit (if needed)
  if (config.press_enter) {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
    );
    element.dispatchEvent(
      new KeyboardEvent("keypress", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
    );
    element.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
    );
  }

  // Blur to trigger validation/autocomplete
  if (config.blur_after !== false) {
    await new Promise((r) => setTimeout(r, 300));
    element.blur();
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
