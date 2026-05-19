# react-coachmark

A flexible, type-safe React library for building guided tours and onboarding experiences on top of [driver.js](https://driverjs.com/).

**Features:**
- 🎯 Built on [driver.js](https://driverjs.com/) for powerful tour capabilities
- 📦 Full TypeScript support with comprehensive type definitions
- 🔌 Fully customizable through dependency injection (adapter pattern)
- 🎪 Queue management with FAQ priority support
- 🔄 Step-by-step action execution (click, input, navigate, drawer management)
- ⏱️ Smart element readiness detection with configurable timeouts
- 🎬 Flexible lifecycle callbacks for deep integration
- 📊 Built-in analytics adapter integration
- 🎨 Support for custom overlays via render props
- 🚀 Production-ready with zero hard dependencies (driver.js is peer-dependent)

## Installation

```bash
npm install react-coachmark driver.js
```

### Peer Dependencies

The following packages must be installed in your project:

```json
{
  "react": ">=16.8.0",
  "react-router-dom": ">=6.0.0",
  "driver.js": ">=1.0.0",
  "jotai": ">=2.0.0"
}
```

## Quick Start

### 1. Setup the Provider

```tsx
import { CoachmarkProvider } from 'react-coachmark';
import { defaultLogger, noopAnalytics } from 'react-coachmark';
import type { CoachmarkAPIClient, CoachmarkDOMUtils } from 'react-coachmark';

// Create your API client
const apiClient: CoachmarkAPIClient = {
  getDetail: async ({ coachmarkId }) => {
    const response = await fetch(`/api/tours/${coachmarkId}`);
    return response.json();
  },
  getPreview: async ({ coachmarkId }) => {
    const response = await fetch(`/api/tours/${coachmarkId}/preview`);
    return response.json();
  },
  getScenario: async ({ scenarioId }) => {
    return { data: {} };
  },
  completeScenario: async ({ scenarioId, data }) => {},
  skipScenario: async ({ scenarioId, data }) => {},
  tsmActionTrigger: async (params) => {},
};

// Create your DOM utilities
const domUtils: CoachmarkDOMUtils = {
  checkElementReadiness: (selector) => document.querySelector(selector),
  isElementVisible: (el) => el && (el as HTMLElement).offsetParent !== null,
};

function App() {
  return (
    <CoachmarkProvider
      apiClient={apiClient}
      domUtils={domUtils}
      analytics={noopAnalytics}
      logger={defaultLogger}
    >
      <YourApp />
    </CoachmarkProvider>
  );
}
```

### 2. Trigger a Tour

```tsx
import { CoachmarkContext } from 'react-coachmark';
import { useContext } from 'react';

function MyComponent() {
  const { triggerCoachmark } = useContext(CoachmarkContext);

  return (
    <button onClick={() => triggerCoachmark({ coachmarkId: 'tour-1' })}>
      Start Tour
    </button>
  );
}
```

## Core Concepts

### Dependency Injection via Adapters

All external dependencies are pluggable adapters. This makes the library completely independent of your backend, analytics system, or logging solution:

```tsx
<CoachmarkProvider
  apiClient={yourBackend}    // Fetch tour data
  domUtils={yourDOMUtils}    // Element detection
  analytics={mixpanel}       // Track events
  logger={yourLogger}        // Debug output
>
```

See **[API Reference](#api-reference)** for detailed adapter interfaces.

### Metadata for Consumer Context

Pass any custom data through tours via metadata. This is perfect for:
- Gamification/missions
- User tracking
- Feature flags
- Custom UI state

```tsx
triggerCoachmark({
  coachmarkId: 'tour-1',
  metadata: {
    userId: '123',
    isMission: true,
    rewardPoints: 100,
  },
});

// Access in callbacks
onGroupComplete={(group, completed) => {
  if (group.metadata?.isMission) {
    // Handle mission completion
  }
}}
```

### Lifecycle Callbacks

React to tour events at key moments:

```tsx
<CoachmarkProvider
  onGroupStart={(group) => console.log('Started:', group.name)}
  onGroupComplete={(group, completed) => console.log('Finished:', completed)}
  onGroupSkip={(group) => console.log('Skipped:', group.name)}
  onStepNext={(index, step) => console.log('Step:', index)}
>
```

### Custom Overlays

Render custom UI over tours (for rewards, mission info, etc.):

```tsx
renderOverlay={({ isOpen, onContinue, onSkip, metadata }) => (
  isOpen && metadata?.isMission ? (
    <MissionReward
      onContinue={onContinue}
      onSkip={onSkip}
      reward={metadata.rewardPoints}
    />
  ) : null
)}
```

## API Reference

### CoachmarkProvider

Main provider managing tour state and lifecycle.

**Props:**
```tsx
interface CoachmarkProviderProps {
  children: React.ReactNode;
  apiClient: CoachmarkAPIClient;           // Required: API client
  domUtils: CoachmarkDOMUtils;             // Required: DOM utilities
  analytics?: CoachmarkAnalytics;          // Optional: analytics adapter
  logger?: CoachmarkLogger;                // Optional: logger adapter
  onGroupStart?: (group) => void;          // Fired when tour starts
  onGroupComplete?: (group, completed) => void; // Fired on completion
  onGroupSkip?: (group) => void;           // Fired when skipped
  onStepNext?: (index, step) => void;      // Fired on step change
  renderOverlay?: (props) => ReactNode;    // Custom overlay renderer
}
```

### useCoachmark Hook

```tsx
const {
  // State
  loading,                 // Tour data loading
  error,                   // Error during tour
  isComplete,              // Tour finished
  isPreviewMode,           // In preview mode
  groupData,               // Current tour
  currentScenario,         // Current scenario
  queueLength,             // Queued tours
  currentRunningGroup,     // Running tour ID
  hasInterruptedItem,      // Has interrupted tour

  // Controls
  triggerCoachmark,        // Start tour
  skipGroup,               // Skip current tour
  setIsPreviewMode,        // Toggle preview mode

  // Reference
  driver,                  // driver.js instance
} = useCoachmark();
```

### triggerCoachmark(options)

```tsx
await triggerCoachmark({
  coachmarkId: 'tour-id',          // Required
  preview?: boolean,                // Optional: preview mode
  faq_title?: string,               // Optional: FAQ mode
  metadata?: Record<string, any>,   // Optional: custom data
});
```

**Behavior:**
- FAQ tours run immediately (highest priority)
- Regular tours are queued
- Duplicate tours are skipped (unless FAQ)

### Adapters

#### CoachmarkAPIClient

```tsx
interface CoachmarkAPIClient {
  getDetail(params: { coachmarkId }): Promise<{ data: CoachmarkGroup }>;
  getPreview(params: { coachmarkId }): Promise<{ data: CoachmarkGroup }>;
  getScenario(params: { scenarioId }): Promise<{ data: CoachmarkScenarioData }>;
  completeScenario(params: { scenarioId; data }): Promise<void>;
  skipScenario(params: { scenarioId; data }): Promise<void>;
  tsmActionTrigger(params): Promise<void>;
  triggerMissionEvent?(params): Promise<void>;  // Optional
}
```

#### CoachmarkDOMUtils

```tsx
interface CoachmarkDOMUtils {
  checkElementReadiness(selector: string | Element, opts?): Element | null;
  isElementVisible(el: Element): boolean;
  getDeviceSignature?(): Promise<string>;  // Optional
}
```

#### CoachmarkAnalytics

```tsx
interface CoachmarkAnalytics {
  track(event: string, props: Record<string, unknown>): void;
}
```

#### CoachmarkLogger

```tsx
interface CoachmarkLogger {
  info(label: string, ...args: unknown[]): void;
  warn(label: string, ...args: unknown[]): void;
  error(label: string, ...args: unknown[]): void;
}
```

## Advanced Examples

### With Analytics

```tsx
import mixpanel from 'mixpanel-browser';

const analytics: CoachmarkAnalytics = {
  track: (event, props) => mixpanel.track(event, props),
};

<CoachmarkProvider analytics={analytics} ... />
```

### With Custom Logger

```tsx
const logger: CoachmarkLogger = {
  info: (label, ...args) => console.log(`[${label}]`, ...args),
  warn: (label, ...args) => console.warn(`[${label}]`, ...args),
  error: (label, ...args) => console.error(`[${label}]`, ...args),
};

<CoachmarkProvider logger={logger} ... />
```

### FAQ Priority Handling

```tsx
// FAQ interrupts current tour
await triggerCoachmark({
  coachmarkId: 'faq-help',
  faq_title: 'How to use this?',
});

// Regular tours queued behind FAQ
await triggerCoachmark({ coachmarkId: 'tour-1' });
await triggerCoachmark({ coachmarkId: 'tour-2' });

// Execution order: FAQ → tour-1 → tour-2
```

### Mission/Gamification Flow

```tsx
<CoachmarkProvider
  onGroupComplete={async (group, completed) => {
    if (group.metadata?.isMission) {
      await awardPoints(group.metadata.points);
      showMissionComplete({ name: group.metadata.missionName });
    }
  }}
  renderOverlay={({ isOpen, onContinue, metadata }) => (
    metadata?.isMission && isOpen ? (
      <MissionRewardPopup
        onContinue={onContinue}
        points={metadata.points}
      />
    ) : null
  )}
>
```

## Testing

Run the comprehensive test suite:

```bash
npm run test:run          # Run tests
npm test                  # Watch mode
npm run test -- --coverage
```

**67 passing unit tests** covering:
- Type definitions
- Adapters and defaults
- Constants and presets
- Utility functions
- Action handlers

See `TEST_SUMMARY.md` for detailed coverage.

## Browser Support

Works with React 16.8+ on:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT © 2025

Built with [driver.js](https://github.com/kamranahmedse/driver.js) (MIT License)

## Resources

- [driver.js Docs](https://driverjs.com/)
- [React Docs](https://react.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/)
