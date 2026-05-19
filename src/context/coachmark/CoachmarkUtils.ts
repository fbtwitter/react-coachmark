import {
  DEFAULT_CONFIG,
  INTERVAL_PRESETS,
  LOADING_SELECTORS,
  TIMEOUT_PRESETS,
  CLEANUP_DELAYS,
} from "./constants";

const createTimeoutManager = () => {
  const timers = new Map<Symbol, { id: ReturnType<typeof setTimeout> | ReturnType<typeof setInterval>; type: string }>();

  const clear = (timerId: Symbol): void => {
    const timer = timers.get(timerId);
    if (!timer) return;
    timer.type === "timeout" ? clearTimeout(timer.id) : clearInterval(timer.id);
    timers.delete(timerId);
  };

  return {
    create: (callback: () => void, duration: number): Symbol => {
      const timerId = Symbol("timeout");
      const id = setTimeout(() => {
        callback();
        timers.delete(timerId);
      }, duration);
      timers.set(timerId, { id, type: "timeout" });
      return timerId;
    },

    createInterval: (callback: () => void, interval: number): Symbol => {
      const timerId = Symbol("interval");
      const id = setInterval(callback, interval);
      timers.set(timerId, { id, type: "interval" });
      return timerId;
    },

    clear,

    clearAll: (): void => {
      timers.forEach((_, timerId) => clear(timerId));
    },

    getActiveCount: (): number => timers.size,
  };
};

const timeoutManager = createTimeoutManager();

interface WaitControllerOptions {
  timeout?: number;
  checkInterval?: number;
  debug?: boolean;
  logPrefix?: string;
}

const createWaitController = (options: WaitControllerOptions = {}) => {
  const config = {
    timeout: options.timeout || TIMEOUT_PRESETS.normal,
    checkInterval: options.checkInterval || INTERVAL_PRESETS.normal,
    debug: options.debug ?? true,
    logPrefix: options.logPrefix || "WaitController",
  };

  const startTime = Date.now();
  const timers: Symbol[] = [];

  const log = (...args: unknown[]): void => {
    if (config.debug) {
      console.info(`[${config.logPrefix}]`, ...args);
    }
  };

  return {
    ...config,
    log,
    elapsed: () => Date.now() - startTime,
    isTimedOut: () => Date.now() - startTime >= config.timeout,
    remainingTime: () => Math.max(0, config.timeout - (Date.now() - startTime)),
    cleanup: (): void => {
      timers.forEach((id) => timeoutManager.clear(id));
      timers.length = 0;
    },
    timers,
  };
};

type WaitController = ReturnType<typeof createWaitController>;

const waitUntil = (
  controller: WaitController,
  condition: () => any,
  onCheck?: ((result: any, checkCount: number, elapsed: number) => void) | null,
  shouldContinue?: (() => boolean) | null
): Promise<any> => {
  return new Promise((resolve) => {
    if (shouldContinue && !shouldContinue()) {
      controller.log("🛑 Interrupted before starting");
      resolve(null);
      return;
    }

    const result = condition();
    if (result) {
      controller.log("✅ Condition met immediately");
      resolve(result);
      return;
    }

    let checkCount = 0;

    const intervalId = timeoutManager.createInterval(() => {
      if (shouldContinue && !shouldContinue()) {
        controller.cleanup();
        controller.log("🛑 Interrupted");
        resolve(null);
        return;
      }

      checkCount++;
      if (controller.isTimedOut()) {
        controller.cleanup();
        controller.log(`⏱️ Timeout after ${controller.elapsed()}ms (${checkCount} checks)`);
        resolve(null);
        return;
      }

      const result = condition();
      onCheck?.(result, checkCount, controller.elapsed());

      if (result) {
        controller.cleanup();
        controller.log(`✅ Condition met after ${controller.elapsed()}ms (${checkCount} checks)`);
        resolve(result);
      }
    }, controller.checkInterval);

    controller.timers.push(intervalId);

    const timeoutId = timeoutManager.create(() => {
      controller.cleanup();
      controller.log(`⏱️ Hard timeout after ${controller.timeout}ms`);
      resolve(null);
    }, controller.timeout);

    controller.timers.push(timeoutId);
  });
};

const waitWithObserver = (
  controller: WaitController,
  condition: () => any,
  observerConfig?: any | null,
  shouldContinue?: (() => boolean) | null
): Promise<any> => {
  return new Promise((resolve) => {
    if (shouldContinue && !shouldContinue()) {
      controller.log("🛑 Interrupted before starting");
      resolve(null);
      return;
    }

    let observer: MutationObserver | null = null;

    const check = (): boolean => {
      if (shouldContinue && !shouldContinue()) {
        controller.cleanup();
        observer?.disconnect();
        controller.log("🛑 Interrupted");
        resolve(null);
        return true;
      }

      const result = condition();
      if (result) {
        controller.cleanup();
        observer?.disconnect();
        controller.log(`✅ Condition met after ${controller.elapsed()}ms`);
        resolve(result);
        return true;
      }
      return false;
    };

    if (check()) return;

    if (observerConfig) {
      observer = new MutationObserver(check);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "style", "disabled", "aria-busy"],
        ...observerConfig,
      });
    }

    const intervalId = timeoutManager.createInterval(() => {
      if (controller.isTimedOut()) {
        controller.cleanup();
        observer?.disconnect();
        controller.log(`⏱️ Timeout after ${controller.elapsed()}ms`);
        resolve(null);
      } else {
        check();
      }
    }, controller.checkInterval);

    controller.timers.push(intervalId);
  });
};

export const findNextValidStep = (steps: any[], currentIndex: number): number | null => {
  for (let i = currentIndex + 1; i < steps.length; i++) {
    const step = steps[i];
    if (!step.element) {
      return i;
    }
    const element = document.querySelector(step.element);
    if (element) {
      return i;
    }
  }
  return null;
};

export const cleanupDriverDOM = async (
  delay: number = 0,
  includeModalClasses: boolean = false
): Promise<void> => {
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  document
    .querySelectorAll(".driver-overlay, .driver-popover")
    .forEach((el) => el.remove());

  const classesToRemove = ["driver-active", "driver-fade"];

  if (includeModalClasses) {
    classesToRemove.push("ReactModal__Body--open");
  }

  document.body.classList.remove(...classesToRemove);
};

export const waitForPageReady = async (options: any = {}): Promise<void> => {
  const controller = createWaitController({
    timeout: options.timeout || TIMEOUT_PRESETS.quick,
    checkInterval: INTERVAL_PRESETS.fast,
    debug: options.debug ?? true,
    logPrefix: "waitForPageReady",
  });

  const checkReady = () => {
    if (document.readyState === "loading") return false;
    return true;
  };

  await waitUntil(controller, checkReady);
};

export const waitForElement = async (
  selector: string,
  options: any = {}
): Promise<Element | null> => {
  const controller = createWaitController({
    timeout: options.timeout || TIMEOUT_PRESETS.normal,
    checkInterval: options.checkInterval || INTERVAL_PRESETS.normal,
    debug: options.debug ?? true,
    logPrefix: `waitForElement:${selector}`,
  });

  const checkElement = () => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const visible = el && (el as HTMLElement).offsetParent !== null;
    return visible ? el : null;
  };

  const useMutationObserver = options.useMutationObserver ?? true;

  return useMutationObserver
    ? waitWithObserver(controller, checkElement, null, options.shouldContinue)
    : waitUntil(controller, checkElement, null, options.shouldContinue);
};

export const waitForElementClickable = async (
  selector: string,
  options: any = {}
): Promise<Element | null> => {
  const controller = createWaitController({
    timeout: options.timeout || TIMEOUT_PRESETS.overlay,
    checkInterval: options.checkInterval || INTERVAL_PRESETS.normal,
    debug: options.debug ?? true,
    logPrefix: `waitForClickable:${selector}`,
  });

  return waitUntil(
    controller,
    () => document.querySelector(selector),
    null,
    options.shouldContinue
  );
};

export const waitForElementEnabled = async (
  selector: string,
  options: any = {}
): Promise<Element | null> => {
  const controller = createWaitController({
    timeout: options.timeout || TIMEOUT_PRESETS.normal,
    checkInterval: options.checkInterval || INTERVAL_PRESETS.normal,
    debug: options.debug ?? true,
    logPrefix: `waitForEnabled:${selector}`,
  });

  if (options.waitForLoading ?? true) {
    await waitForPageReady({
      timeout: TIMEOUT_PRESETS.quick,
      debug: controller.debug,
    });
  }

  return waitUntil(controller, () => document.querySelector(selector), null, options.shouldContinue);
};

export const waitForElementFullyReady = async (
  selector: string,
  options: any = {}
): Promise<Element | null> => {
  const totalTimeout = options.timeout || TIMEOUT_PRESETS.overlay;
  const element = await waitForElement(selector, { timeout: totalTimeout, ...options });
  return element;
};

export const waitForElementAndStart = waitForElement;

export const showCelebration = (): void => {
  const celebration = document.createElement("div");
  celebration.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 999999; text-align: center;
  `;
  celebration.innerHTML = `
    <div style="margin-top: 20vh; font-size: 64px; animation: celebrate-bounce 0.8s ease;">
      🎉
    </div>
  `;
  document.body.appendChild(celebration);

  setTimeout(() => {
    celebration.style.transition = "opacity 0.5s";
    celebration.style.opacity = "0";
    setTimeout(() => celebration.remove(), 500);
  }, 2000);
};

export const mergeScenarioConfig = (scenarioData: any, groupRules: any): Record<string, unknown> => ({
  ...DEFAULT_CONFIG,
  skipSilently: groupRules.rule_skip === "1",
  skipMissing: groupRules.rule_skip === "2",
  nextBtnText: scenarioData.button_next || "Lanjut",
  doneBtnText: scenarioData.button_complete || "Selesai",
  skipBtnText: scenarioData.button_skip || "Lewati",
  showCelebration: scenarioData.celebration_on_complete === "1" || false,
});

export const mapStepsToDriver = (steps: any[]): any[] =>
  steps.map((s) => {
    let element = s.element;
    if (element && !element.startsWith(".") && !element.startsWith("#")) {
      element = `.${element}`;
    }
    return {
      element: element || undefined,
      popover: {
        title: s.title,
        description: s.subtitle,
        side: s.position || "bottom",
        align: s.alignment || "center",
      },
      stepData: s,
    };
  });

export const cleanupAllTimeouts = (): void => {
  timeoutManager.clearAll();
};

export const getActiveTimeoutCount = (): number => timeoutManager.getActiveCount();

export const prepareCoachmark = (groupDetail: any, isPreview: boolean): Record<string, unknown> => {
  return {
    group_id: String(groupDetail.id),
    group_name: groupDetail.name || groupDetail.id,
    method: groupDetail.tsm_id ? "tsm" : isPreview ? "preview" : "manual",
    ...(groupDetail.tsm_id && {
      tsm_id: groupDetail.tsm_id,
      tsm_name: groupDetail.tsm_name,
      osem_audience_id: groupDetail.osem_audience_id,
      osem_audience_name: groupDetail.osem_audience_name,
    }),
  };
};

export const findStartingStep = async (
  driverSteps: any[],
  scenarioData: any,
  location: any,
  currentGroupId: any,
  currentLoadingGroupRef: any,
  groupData: any = null
): Promise<{ startIndex: number; element: Element } | null> => {
  return null;
};
