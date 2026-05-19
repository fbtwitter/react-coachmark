import React from "react";
import { handleClickAction } from "../action/clickAction";
import { handleCloseDrawerAction } from "../action/closeDrawerAction";
import { handleInputAction } from "../action/inputAction";
import { handleNavigateAction } from "../action/navigateAction";
import { handleOpenDrawerAction } from "../action/openDrawerAction";
import {
  waitForElement,
  waitForElementEnabled,
  waitForPageReady,
} from "../CoachmarkUtils";
import { TIMEOUT_PRESETS } from "../constants";

interface BaseConfig extends Record<string, unknown> {
  timeout: number;
  wait_before: number;
  wait_after: number;
  wait_for_loading: boolean;
  wait_for_visible: boolean;
  wait_for?: string;
  wait_for_next_element?: boolean;
}

interface NextElementValidation {
  selector?: string;
  element?: Element | null;
  properties?: Record<string, unknown>;
  isVisible?: boolean;
  isReady?: boolean;
  needsHandling?: boolean;
  skip_enabled_check_for?: string;
}

export interface ActionResult {
  shouldComplete?: boolean;
  success: boolean;
  nextElementMissing?: boolean;
  nextElementSelector?: string;
  nextElementValid?: boolean;
}

export interface ActionConfig {
  action?: string;
  [key: string]: unknown;
}

const DEFAULT_BASE_CONFIG: BaseConfig = {
  timeout: TIMEOUT_PRESETS.patient,
  wait_before: 0,
  wait_after: 200,
  wait_for_loading: true,
  wait_for_visible: true,
};

export const parseBaseConfig = (
  config: Record<string, unknown>,
  nextElementValidation: NextElementValidation | null = null
): BaseConfig => {
  const baseConfig: BaseConfig = {
    ...DEFAULT_BASE_CONFIG,
    ...config,
  } as BaseConfig;

  if (nextElementValidation?.selector && !baseConfig.wait_for) {
    baseConfig.wait_for = nextElementValidation.selector;
    baseConfig.wait_for_next_element = true;
  }

  return baseConfig;
};

export const executePreAction = async (config: BaseConfig): Promise<void> => {
  const { wait_before } = config;

  if (wait_before > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait_before));
  }
};

export const executePostAction = async (
  config: BaseConfig,
  driver: any,
  nextElementValidation: NextElementValidation | null = null
): Promise<ActionResult> => {
  const {
    wait_for,
    wait_after,
    timeout,
    wait_for_loading,
    wait_for_next_element,
  } = config;

  const isLastStep = driver?.isLastStep();

  await new Promise((resolve) => setTimeout(resolve, 300));

  if (isLastStep) {
    return { shouldComplete: true, success: true };
  }

  const nextAlreadyExists = wait_for && document.querySelector(wait_for);

  if (wait_for) {
    const waitFn =
      nextElementValidation?.needsHandling &&
      nextElementValidation?.properties?.skip_enabled_check_for
        ? waitForElementEnabled
        : waitForElement;

    if (nextAlreadyExists) {
      const effectiveTimeout = TIMEOUT_PRESETS.safe;
      await waitFn(wait_for, {
        ...nextElementValidation?.properties,
        timeout: effectiveTimeout,
        waitForLoading: false,
        debug: true,
      });
    } else {
      let waitResult = await waitFn(wait_for, {
        ...nextElementValidation?.properties,
        timeout,
        waitForLoading: false,
        debug: true,
      });

      if (!waitResult && wait_for_next_element) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        await waitFn(wait_for, {
          ...nextElementValidation?.properties,
          timeout: TIMEOUT_PRESETS.quick,
          waitForLoading: true,
          debug: true,
        });
      }

      if (wait_for_next_element && !waitResult) {
        return {
          shouldComplete: false,
          success: false,
          nextElementMissing: true,
          nextElementSelector: wait_for,
        };
      }
    }
  } else if (wait_for_loading) {
    await waitForPageReady({ timeout, debug: true });
  }

  if (wait_after > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait_after));
  }

  if (nextElementValidation?.selector && !wait_for_next_element) {
    await new Promise((resolve) => setTimeout(resolve, 200));

    const revalidatedElement = document.querySelector(
      nextElementValidation.selector
    );
    const revalidatedVisible =
      revalidatedElement && (revalidatedElement as HTMLElement).offsetParent !== null;

    if (!revalidatedElement || !revalidatedVisible) {
      return {
        shouldComplete: false,
        success: false,
        nextElementMissing: true,
        nextElementSelector: nextElementValidation.selector,
      };
    }

    nextElementValidation.element = revalidatedElement;
    nextElementValidation.isVisible = revalidatedVisible;
    nextElementValidation.needsHandling = false;
  }

  return { shouldComplete: false, success: true, nextElementValid: true };
};

export const createActionHandler = (
  navigate: any,
  isIntentionalNavRef: React.MutableRefObject<boolean> | null = null
) => {
  const processAction = async (
    actionConfig: ActionConfig,
    driver: any,
    stepElement: Element,
    nextElementValidation: NextElementValidation | null
  ): Promise<ActionResult> => {
    const { action } = actionConfig;

    if (isIntentionalNavRef) {
      isIntentionalNavRef.current = true;
    }

    switch (action) {
      case "click":
        return await handleClickAction(
          actionConfig,
          driver,
          stepElement,
          nextElementValidation
        );
      case "navigate":
        return await handleNavigateAction(
          actionConfig,
          driver,
          navigate,
          nextElementValidation
        );
      case "input":
        return await handleInputAction(
          actionConfig,
          driver,
          stepElement,
          nextElementValidation
        );
      case "open_drawer":
        return await handleOpenDrawerAction(
          actionConfig,
          driver,
          stepElement,
          nextElementValidation
        );
      case "close_drawer":
        return await handleCloseDrawerAction(
          actionConfig,
          driver,
          nextElementValidation,
          nextElementValidation
        );
      default:
        return { shouldComplete: false, success: false };
    }
  };

  const processPropertiesOnNext = async (
    properties: Record<string, unknown>,
    driver: any,
    stepElement: Element,
    nextElementValidation: NextElementValidation | null
  ): Promise<Record<string, unknown>> => {
    if (properties.action) {
      const result = await processAction(
        properties as ActionConfig,
        driver,
        stepElement,
        nextElementValidation
      );

      if (result.nextElementMissing) {
        return {
          handled: false,
          nextElementMissing: true,
          nextElementSelector: result.nextElementSelector,
        };
      }

      if (result.shouldComplete) {
        return { handled: false, shouldComplete: true };
      }

      return { handled: true, success: result.success };
    }

    if (properties.actions && Array.isArray(properties.actions)) {
      for (let i = 0; i < (properties.actions as any[]).length; i++) {
        const actionConfig = (properties.actions as any[])[i];
        const result = await processAction(
          actionConfig,
          driver,
          stepElement,
          nextElementValidation
        );

        if (result.nextElementMissing) {
          return {
            handled: false,
            nextElementMissing: true,
            nextElementSelector: result.nextElementSelector,
          };
        }

        if (result.shouldComplete) {
          return { handled: false, shouldComplete: true };
        }
      }
      return { handled: true, success: true };
    }

    return { handled: false };
  };

  return { processAction, processPropertiesOnNext };
};
