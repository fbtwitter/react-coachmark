import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
} from "../handlers/actionHandlers";

export const handleNavigateAction = async (
  config,
  driver,
  navigate,
  nextElementValidation
) => {
  const baseConfig = parseBaseConfig(config, nextElementValidation);

  await executePreAction(baseConfig);

  if (config.reload) {
    window.location.reload();
  } else {
    navigate(config.url);
  }

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
