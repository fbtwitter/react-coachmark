import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
} from "../handlers/actionHandlers";

export const handleCloseDrawerAction = async (
  config,
  driver,
  handlers,
  nextElementValidation
) => {
  const baseConfig = parseBaseConfig(config, nextElementValidation);

  await executePreAction(baseConfig);

  const drawerId = config.drawer_id || null;

  // Method 1: ESC key
  if (config.use_escape) {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
      })
    );
  }

  // Method 2: Close all
  else if (config.close_all && handlers.closeAllDrawers) {
    document.dispatchEvent(
      new CustomEvent("coachmark:closeAllDrawers", { bubbles: true })
    );
    await handlers.closeAllDrawers();
  }

  // Method 3: Close specific (default)
  else if (handlers.closeDrawer) {
    document.dispatchEvent(
      new CustomEvent("coachmark:closeDrawer", {
        detail: { drawerId },
        bubbles: true,
      })
    );
    await handlers.closeDrawer(drawerId);
  }

  await executePostAction(baseConfig, driver, nextElementValidation);
};
