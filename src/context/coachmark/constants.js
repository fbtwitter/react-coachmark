export const DEFAULT_CONFIG = {
  disableActiveInteraction: true,
  popoverClass: "driverjs-theme",
  overlayColor: "rgba(0,0,0,0.7)",
  overlayOpacity: 0.6,
  showButtons: ["next", "close"],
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
};

export const INTERVAL_PRESETS = {
  fast: 100,
  normal: 500,
  slow: 1000,
};

// Cleanup delays for driver.js DOM elements and queue processing
export const CLEANUP_DELAYS = {
  driverDOM: 100, // Delay before cleaning up driver.js DOM elements
  queueProcessing: 800, // Delay before processing next coachmark in queue
  faqInterrupt: 300, // Delay for FAQ interruption (faster for responsiveness)
  domStabilization: 150, // Delay to let DOM stabilize after cleanup
};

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
];
