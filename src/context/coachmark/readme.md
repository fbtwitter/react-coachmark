# Coachmark System Documentation

> **Quick Start**: This system guides users through your app with interactive tours using Driver.js. Create scenarios with steps, add actions (click, input, navigate), and let the system handle element readiness and timing automatically.

---

## Table of Contents

1. [Quick Reference](#quick-reference)
2. [Scenario Management](#scenario-management)
3. [Step Configuration](#step-configuration)
4. [Action Types](#action-types)
5. [Element Readiness System](#element-readiness-system)
6. [Usage Examples](#usage-examples)
7. [Advanced Features](#advanced-features)
8. [Troubleshooting](#troubleshooting)

---

## Quick Reference

### Common Configuration Options

```javascript
// Basic step with action
{
  element: '#my-button',
  popover: {
    title: 'Click Here',
    description: 'Submit your form',
    properties: {
      action: "click",           // What to do
    }
  }
}
```

### Action Types Quick Reference

| Action         | Purpose       | Required Props    | Common Options                |
| -------------- | ------------- | ----------------- | ----------------------------- |
| `click`        | Click element | -                 | `double_click`, `right_click` |
| `input`        | Type text     | `value`           | `press_enter`, `blur_after`   |
| `navigate`     | Go to URL     | `url` or `reload` | `wait_for`                    |
| `open_drawer`  | Open modal    | `drawer_id`       | `data`                        |
| `close_drawer` | Close modal   | -                 | `drawer_id`, `use_escape`     |

---

## Scenario Management

### Queue System

The system maintains a queue of scenarios to ensure proper execution order:

- **Capacity**: Maximum 10 scenarios
- **Priority**: FAQ scenarios (prefix `FAQ_PRIORITY_`) execute first
- **Interruption**: New scenarios can interrupt current ones
- **Resumption**: Interrupted scenarios are preserved and can resume

### Scenario Lifecycle

```
┌─────────────┐
│   LOADING   │ → Validates data, prepares steps
└──────┬──────┘
       ↓
┌─────────────┐
│   RACING    │ → Waits for first ready element
└──────┬──────┘
       ↓
┌─────────────┐
│  EXECUTION  │ → Runs steps sequentially
└──────┬──────┘
       ↓
┌─────────────┐
│   CLEANUP   │ → Resets state, processes queue
└─────────────┘
```

#### 1. Loading Phase

- Validates scenario data structure
- Maps steps to Driver.js format
- Handles initial page navigation if needed

#### 2. Racing Phase (First Step Only)

- Implements "first ready wins" strategy
- Supports `bypass_if_next_element_ready` for skip logic
- Includes timeout fallback mechanism

#### 3. Execution Phase

- Processes each step sequentially
- Executes actions defined in step properties
- Tracks completion and navigation state

#### 4. Cleanup Phase

- Preserves state if interrupted
- Resets tracking references
- Triggers next queued scenario

### State Management

**Key References** (do not modify directly):

```javascript
currentRunningGroupRef; // Active scenario ID
isNaturalCompletionRef; // True if completed normally
hasSeenHighlightRef; // Tracks step visibility
isIntentionalNavRef; // Distinguishes navigation types
```

### Navigation Handling

The system intelligently handles page navigation:

- **Intentional Navigation**: Preserves scenario state (e.g., step with navigate action)
- **Unintentional Navigation**: Triggers cleanup (e.g., user clicks back button)
- **FAQ Exception**: Special rules for FAQ scenario navigation

---

## Step Configuration

### Basic Step Structure

```javascript
{
  element: '#target-element',        // CSS selector (required)
  popover: {
    title: 'Step Title',             // Shown in popover
    description: 'Instructions',     // Detailed text
    side: 'bottom',                  // Placement: top|right|bottom|left
    align: 'center',                 // Alignment: start|center|end
    properties: {                    // Action configuration
      // ... see sections below
    }
  }
}
```

### Base Properties (All Actions)

These apply to every action type:

```javascript
properties: {
  // Timing
  timeout: 15000,              // Max wait time (default: TIMEOUT_PRESETS.patient)
  wait_before: 0,              // Delay before action (ms)
  wait_after: 500,             // Delay after action (ms)

  // Element Readiness
  wait_for_loading: true,      // Wait for page to be ready
  wait_for_visible: true,      // Scroll element into view
  wait_for: '.other-element',  // Wait for this element after action

  // Optimization (Advanced)
  skip_enabled_check_for: '.ready-indicator', // Skip full check if this is enabled
}
```

### First Step Special Properties

Use these **only on the first step** to ensure prerequisites:

```javascript
properties: {
  // Prerequisites
  requires: '.sidebar',              // Single element that must exist
  requires: ['.header', '.menu'],    // Multiple elements that must exist
  requires_enabled: true,            // Wait until required elements are enabled (not just visible)

  // ... other properties
}
```

**How it works:**

- 30% of timeout allocated for `requires` check
- 70% of timeout allocated for target element readiness
- If any required element times out, the scenario fails

**Example:**

```javascript
{
  element: '#submit-button',
  popover: {
    title: 'Submit Form',
    properties: {
      requires: ['.form-fields', '.terms-checkbox'],
      requires_enabled: true,  // Wait until form is interactive
      action: 'click'
    }
  }
}
```

---

## Action Types

### 1. Click Action

Click, double-click, or right-click elements.

```javascript
properties: {
  action: "click",

  // Target
  target: ".submit-button",    // Optional: specific selector (uses step element if omitted)

  // Click Type
  double_click: false,         // Enable double-click
  right_click: false,          // Enable context menu (right-click)
}
```

**Example: Double-click to Edit**

```javascript
properties: {
  action: "click",
  target: ".editable-cell",
  double_click: true,
}
```

---

### 2. Input Action

Type text into input fields.

```javascript
properties: {
  action: "input",

  // Required
  value: "Hello World",        // Text to type

  // Target
  target: "#message-input",    // Optional: specific selector
  target_field: "message",     // Field name for custom event

  // Behavior
  press_enter: false,          // Submit after typing
  blur_after: true,            // Remove focus after typing
  dispatch_event: true,        // Trigger coachmark:insertText event
}
```

**Example: Search Input**

```javascript
properties: {
  action: "input",
  value: "Product Search",
  target: "#search-box",
  press_enter: true,           // Trigger search
}
```

---

### 3. Navigate Action

Navigate to different pages or reload current page.

```javascript
properties: {
  action: "navigate",

  // Destination (choose one)
  url: "/dashboard",           // Relative or absolute URL
  reload: false,               // Or reload current page
}
```

**Example: Go to Settings**

```javascript
properties: {
  action: "navigate",
  url: "/settings",
}
```

**Example: Reload Page**

```javascript
properties: {
  action: "navigate",
  reload: true,
}
```

---

### 4. Drawer Actions

Open or close modal drawers (see `ChatDrawer.jsx` for available drawer IDs).

#### Open Drawer

```javascript
properties: {
  action: "open_drawer",

  // Required
  drawer_id: "AdjustCart",        // Drawer identifier

  // Optional
  data: {                      // Data passed to drawer
    productId: "SKU123",
    quantity: 5
  }
}
```

**Auto-extraction**: Some drawers automatically extract data from the current element:

- `AdjustCart` / `AdjustQueueCart`: Extracts product details

**Example:**

```javascript
properties: {
  action: "open_drawer",
  drawer_id: "AdjustCart",
}
```

#### Close Drawer

```javascript
properties: {
  action: "close_drawer",

  // Optional
  drawer_id: "AdjustCart",        // Specific drawer to close
  use_escape: false,           // Close via ESC key
  close_all: false,            // Close all open drawers
}
```

**Example: Close All Drawers**

```javascript
properties: {
  action: "close_drawer",
  close_all: true,
}
```

---

### 5. Multiple Actions (Sequential)

⚠️ **Experimental**: Not thoroughly tested.

```javascript
properties: {
  actions: [
    { action: "click", target: ".menu" },
    { action: "input", value: "Search", target: "#search" },
    { action: "click", target: ".search-btn" },
  ];
}
```

---

## Element Readiness System

### Three-Phase Verification

Before executing any action, the system verifies element readiness in three phases:

```
Phase 1: Existence & Visibility
    ↓
Phase 2: Clickability
    ↓
Phase 3: Enabled State
    ↓
✅ Ready
```

#### Phase 1: Existence & Visibility (~33% of timeout)

**Checks:**

- Element exists in DOM
- Element is visible (not `display: none`)
- Not translated off-screen (`translate-y-full`, etc.)
- Has valid dimensions
- Optionally: Page loading complete

**When it fails:**

- Element selector is wrong
- Element hasn't rendered yet
- Element is hidden by CSS

---

#### Phase 2: Clickability (~33% of timeout)

**Checks:**

- Element is within viewport
- Element is not covered by overlays
- Element is not obscured by other elements
- Element has clickable area

**When it fails:**

- Modal or overlay is on top
- Element is behind another component
- Element is outside viewport

---

#### Phase 3: Enabled State (~33% of timeout)

**Checks:**

- Element is not disabled (`disabled` attribute)
- Not marked as disabled via `aria-disabled="true"`
- All child interactive elements are enabled
- Not styled as disabled (opacity, cursor, etc.)

**Optimization: Skip Indicator**

If you have a reliable "ready" indicator, skip the expensive full check:

```javascript
properties: {
  skip_enabled_check_for: ".submit-ready-indicator",
  // If this element is enabled, assume everything is ready
}
```

**When it fails:**

- Button is disabled
- Form is still validating
- Required fields are empty

---

### Complete Action Flow

```
1. wait_before delay
2. Three-phase readiness check
3. Execute action
4. 400ms UI stabilization
5. Refresh driver
6. Fade out popover
7. wait_for_loading check (if enabled)
8. wait_for element check (if specified)
9. wait_after delay
10. Next step or complete
```

---

## Usage Examples

### Example : First Step with Prerequisites

```javascript
{
  element: '#checkout-button',
  popover: {
    title: 'Proceed to Checkout',
    description: 'Complete your purchase',
    properties: {
      // Wait for prerequisites first
      requires: [".cart-items", ".shipping-address"],
      requires_enabled: true,

      // Optimization
      skip_enabled_check_for: ".checkout-ready",

      // Action
      action: "click",
    }
  }
}
```

---

## Advanced Features

### Custom Events

The system dispatches events you can listen to:

```javascript
// Listen for drawer open
document.addEventListener("coachmark:openDrawer", (e) => {
  console.log("Drawer opened:", e.detail.drawerId, e.detail.data);
});

// Listen for text insertion
document.addEventListener("coachmark:insertText", (e) => {
  console.log("Text inserted:", e.detail.value, e.detail.field);
});
```

**Available Events:**

- `coachmark:openDrawer` - Drawer opened with ID and data
- `coachmark:closeDrawer` - Specific drawer closed
- `coachmark:closeAllDrawers` - All drawers closed
- `coachmark:insertText` - Text input with value and field

---

### Analytics Integration

The system automatically tracks:

- Scenario start/completion
- Step progression
- Page location
- Completion status
- Time taken

This data is sent to your analytics platform (e.g., Mixpanel).

---

### Timeout Presets

Use predefined timeout values for consistency:

```javascript
TIMEOUT_PRESETS = {
  quick: 3000, // Fast operations
  normal: 5000, // Standard operations
  patient: 10000, // Complex operations
  overlay: 15000, // Overlays/modals
};

// Usage
properties: {
  timeout: TIMEOUT_PRESETS.patient;
}
```

---

## Troubleshooting

### Element Not Found

**Problem**: Step times out waiting for element

**Solutions:**

1. Verify selector is correct: `document.querySelector('.my-element')`
2. Check if element exists at the right time
3. Add `requires` to wait for prerequisites
4. Increase `timeout` value
5. Check browser console for errors

---

### Element Not Clickable

**Problem**: Phase 2 fails, element covered by overlay

**Solutions:**

1. Ensure modals/drawers are closed first
2. Add `wait_for_loading: true` to wait for overlays to clear
3. Use `close_drawer` action before clicking
4. Check z-index conflicts
5. Verify element is in viewport

---

### Element Disabled

**Problem**: Phase 3 fails, interactive elements disabled

**Solutions:**

1. Use `requires_enabled: true` to wait until enabled
2. Verify form validation passes
3. Check required fields are filled
4. Use `skip_enabled_check_for` if you have a ready indicator
5. Increase `timeout` to allow more processing time

---

### Action Not Executing

**Problem**: Action doesn't seem to trigger

**Solutions:**

1. Check browser console for JavaScript errors
2. Verify `onNext` handler is properly attached
3. Ensure `processPropertiesOnNext` is called
4. Check if action syntax is correct
5. Add `wait_before` delay if element needs time to initialize

---

### Navigation Issues

**Problem**: Page navigates but scenario breaks

**Solutions:**

1. Use `action: "navigate"` for intentional navigation
2. Add `wait_for` to wait for elements on new page
3. Increase `timeout` for slow page loads
4. Check if `isIntentionalNavRef` is properly set
5. Review navigation handling logic

---

### Performance Issues

**Problem**: Steps are too slow

**Solutions:**

1. Use `skip_enabled_check_for` when possible
2. Set `wait_for_loading: false` if page is already ready
3. Reduce `wait_after` values
4. Remove unnecessary `wait_for` checks
5. Use smaller `timeout` values for fast operations

---

## Best Practices

### ✅ Do

- Use semantic, stable selectors (IDs, data attributes)
- Add `requires` for first steps with dependencies
- Use `skip_enabled_check_for` when you have ready indicators
- Set appropriate timeouts based on operation complexity
- Test scenarios on slow connections
- Add meaningful titles and descriptions

### ❌ Don't

- Use fragile selectors (nth-child, complex combinators)
- Skip readiness checks unless necessary
- Use very long timeouts as a workaround
- Chain too many steps without validation
- Assume immediate availability of dynamic content
- Forget to handle navigation properly

---

## Reference

### Available Drawers

See `./src/components/InHouse/ChatDrawer/ChatDrawer.jsx` for:

- Drawer IDs
- Expected data structure
- Drawer-specific behaviors

### State References

Do not modify these directly:

```javascript
currentRunningGroupRef; // string | null
isNaturalCompletionRef; // boolean
hasSeenHighlightRef; // boolean
isIntentionalNavRef; // boolean
```

### File Locations

- Action Handlers: `./handlers/actionHandlers.js`
- Coachmark Utils: `./utils/coachmarkUtils.js`
- Constants: `./constants.js`

---

## Support

For issues or questions:

1. Check browser console for errors
2. Review this documentation
3. Test with simplified scenarios
4. Check element selectors in DevTools
5. Contact the development team

---

**Last Updated**: December 2024  
**Version**: 2.0
