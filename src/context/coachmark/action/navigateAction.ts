import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
  type ActionResult,
} from "../handlers/actionHandlers";

export const handleNavigateAction = async (
  config: Record<string, unknown>,
  driver: any,
  navigate: (path: string) => void,
  nextElementValidation: any
): Promise<ActionResult> => {
  const baseConfig = parseBaseConfig(config, nextElementValidation);

  await executePreAction(baseConfig);

  if (config.reload) {
    window.location.reload();
  } else {
    navigate(config.url as string);
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
