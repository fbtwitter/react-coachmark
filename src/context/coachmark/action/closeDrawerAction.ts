import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
  type ActionResult,
} from "../handlers/actionHandlers";

export const handleCloseDrawerAction = async (
  config: Record<string, unknown>,
  driver: any,
  handlers: any,
  nextElementValidation: any
): Promise<ActionResult> => {
  const baseConfig = parseBaseConfig(config, nextElementValidation);

  await executePreAction(baseConfig);

  const drawerId = (config.drawer_id || null) as string | null;

  if (config.use_escape) {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
      })
    );
  } else if (config.close_all && handlers.closeAllDrawers) {
    document.dispatchEvent(
      new CustomEvent("coachmark:closeAllDrawers", { bubbles: true })
    );
    await handlers.closeAllDrawers();
  } else if (handlers.closeDrawer) {
    document.dispatchEvent(
      new CustomEvent("coachmark:closeDrawer", {
        detail: { drawerId },
        bubbles: true,
      })
    );
    await handlers.closeDrawer(drawerId);
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
