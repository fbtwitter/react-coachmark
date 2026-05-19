import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
  type ActionResult,
} from "../handlers/actionHandlers";

export const handleInputAction = async (
  config: Record<string, unknown>,
  driver: any,
  stepElement: Element,
  nextElementValidation: any
): Promise<ActionResult> => {
  if (!config.value) {
    return { shouldComplete: false, success: false };
  }

  const baseConfig = parseBaseConfig(config, nextElementValidation);
  await executePreAction(baseConfig);

  const element = config.target
    ? document.querySelector(config.target as string)
    : stepElement;

  if (!element) {
    return { shouldComplete: false, success: false };
  }

  const isInput = element.tagName === "INPUT" || element.tagName === "TEXTAREA";
  const isContentEditable = (element as any).isContentEditable;

  if (!isInput && !isContentEditable) {
    return { shouldComplete: false, success: false };
  }

  (element as HTMLElement).focus();

  if (isInput) {
    (element as HTMLInputElement).value = config.value as string;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    element.textContent = config.value as string;
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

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

  if (config.blur_after !== false) {
    await new Promise((r) => setTimeout(r, 300));
    (element as HTMLElement).blur();
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
