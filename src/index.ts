// Types - all exported for library consumers
export type {
  CoachmarkLogger,
  CoachmarkAnalytics,
  CoachmarkDOMUtils,
  CoachmarkAPIClient,
  CoachmarkGroup,
  CoachmarkScenarioData,
  CoachmarkStep,
  CoachmarkContextValue,
  CoachmarkProviderProps,
  TriggerCoachmarkOptions,
  CoachmarkOverlayProps,
} from './types/index';

// Default adapters
export { defaultLogger, noopAnalytics } from './adapters/defaults';

// Main provider and context
export { CoachmarkContext, CoachmarkProvider } from './context/coachmark/CoachmarkContext';

// Hooks
export { useCoachmarkCleanup } from './context/coachmark/hooks/useCoachmarkCleanup';
export { useScenarioLoader } from './context/coachmark/hooks/useScenarioLoader';

// Utilities
export {
  findStartingStep,
  findNextValidStep,
  waitForPageReady,
  waitForElement,
  waitForElementClickable,
  waitForElementEnabled,
  waitForElementFullyReady,
  cleanupDriverDOM,
  cleanupAllTimeouts,
  getActiveTimeoutCount,
  prepareCoachmark,
  mergeScenarioConfig,
  mapStepsToDriver,
  showCelebration,
} from './context/coachmark/CoachmarkUtils';

// Constants
export {
  DEFAULT_CONFIG,
  TIMEOUT_PRESETS,
  INTERVAL_PRESETS,
  LOADING_SELECTORS,
  CLEANUP_DELAYS,
} from './context/coachmark/constants';

// Action handlers
export { createActionHandler } from './context/coachmark/handlers/actionHandlers';
export { createCompletionHandler } from './context/coachmark/handlers/completionHandlers';
export { createNextButtonHandlers } from './context/coachmark/handlers/nextButtonHandlers';
export { createNextClickHandler } from './context/coachmark/handlers/nextClickHandlers';
export { createPopoverHandler } from './context/coachmark/handlers/popoverHandlers';
