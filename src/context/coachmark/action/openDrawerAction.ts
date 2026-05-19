import {
  executePostAction,
  executePreAction,
  parseBaseConfig,
  type ActionResult,
} from "../handlers/actionHandlers";

const extractDrawerData = (
  drawerId: string,
  config: Record<string, unknown>,
  highlightedElement: Element
): Record<string, unknown> => {
  let data = (config.data as Record<string, unknown>) || {};

  // Auto-extract for AdjustCart and AdjustQueueCart drawers
  if (
    (drawerId === "AdjustCart" || drawerId === "AdjustQueueCart") &&
    highlightedElement
  ) {
    const dataset = (highlightedElement as HTMLElement).dataset;
    const productId = dataset?.productId;

    const productData: Record<string, unknown> = {
      productId: productId || data.productId,
      productName: dataset?.productName,
      price: dataset?.price,
      sku: dataset?.sku,
      qty: dataset?.qty,
      ...data,
    };

    data = Object.fromEntries(
      Object.entries(productData).filter(([, v]) => v !== undefined)
    );
  }

  return data;
};

const dispatchDrawerEvent = (
  eventName: string,
  detail: Record<string, unknown>
) => {
  document.dispatchEvent(
    new CustomEvent(eventName, {
      detail,
      bubbles: true,
      cancelable: true,
    })
  );
};

export const handleOpenDrawerAction = async (
  config: Record<string, unknown>,
  driver: any,
  stepElement: Element,
  nextElementValidation: any
): Promise<ActionResult> => {
  if (!config.drawer_id) {
    return { shouldComplete: false, success: false };
  }

  const baseConfig = parseBaseConfig(config, nextElementValidation);
  await executePreAction(baseConfig);

  const drawerId = config.drawer_id as string;
  const highlightedElement = stepElement;
  const drawerData = extractDrawerData(drawerId, config, highlightedElement);

  dispatchDrawerEvent("coachmark:openDrawer", {
    drawerId,
    data: drawerData,
    action: drawerId,
  });

  return await executePostAction(baseConfig, driver, nextElementValidation);
};
