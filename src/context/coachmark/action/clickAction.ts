import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
  type ActionResult,
} from "../handlers/actionHandlers";

export const handleClickAction = async (
  config: Record<string, unknown>,
  driver: any,
  stepElement: Element,
  nextElementValidation: any
): Promise<ActionResult> => {
  const baseConfig = parseBaseConfig(config, nextElementValidation);

  await executePreAction(baseConfig);

  const element = config.target
    ? document.querySelector(config.target as string)
    : stepElement;

  if (!element) {
    return { shouldComplete: false, success: false };
  }

  if (config.double_click) {
    element.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  } else if (config.right_click) {
    element.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
  } else {
    element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
    (element as HTMLElement).click();
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
