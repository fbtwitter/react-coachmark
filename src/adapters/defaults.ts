import { CoachmarkLogger, CoachmarkAnalytics } from '../types/index';

/**
 * Default console-based logger
 * Prefixes each log with [label] for easy identification
 */
export const defaultLogger: CoachmarkLogger = {
  info: (label, ...args) => console.info(`[${label}]`, ...args),
  warn: (label, ...args) => console.warn(`[${label}]`, ...args),
  error: (label, ...args) => console.error(`[${label}]`, ...args),
};

/**
 * No-op analytics adapter
 * Does nothing by default. Consumers plug in their own analytics (Mixpanel, Segment, etc.)
 */
export const noopAnalytics: CoachmarkAnalytics = {
  track: () => {
    // No-op
  },
};
