export const DEFAULT_CONFIG = {
  disableActiveInteraction: true,
  popoverClass: "driverjs-theme",
  overlayColor: "rgba(0,0,0,0.7)",
  overlayOpacity: 0.6,
  showButtons: ["next", "close"] as any,
  showProgress: true,
  progressText: "{{current}} dari {{total}}",
  allowClose: false,
  stagePadding: 6,
  stageRadius: 8,
  smoothScroll: true,
};

export const TIMEOUT_PRESETS = {
  instant: 1000,
  safe: 2000,
  quick: 5000,
  normal: 10000,
  patient: 15000,
  overlay: 45000,
  fullReady: 300000,
} as const;

export const INTERVAL_PRESETS = {
  fast: 100,
  normal: 500,
  slow: 1000,
} as const;

export const CLEANUP_DELAYS = {
  driverDOM: 100,
  queueProcessing: 800,
  faqInterrupt: 300,
  domStabilization: 150,
} as const;

export const LOADING_SELECTORS = [
  ".loading",
  ".skeleton",
  ".spinner",
  '[data-loading="true"]',
  '[aria-busy="true"]',
  ".animate-pulse",
  ".animate-spin",
  "figure.animate-spin",
  ".chatbot-loader",
] as const;

export type TimeoutPreset = keyof typeof TIMEOUT_PRESETS;
export type IntervalPreset = keyof typeof INTERVAL_PRESETS;
export type CleanupDelay = keyof typeof CLEANUP_DELAYS;
