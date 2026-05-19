# Integration Guide: Using react-coachmark in Your Project

This guide explains how to integrate the generic `react-coachmark` library into your project (ayo-cita) with your custom business logic like missions, achievements, and rewards.

## Core Principle

**react-coachmark is completely generic.** It doesn't know about missions, rewards, achievements, or any business logic. You control what goes into each tour via the `metadata` field and lifecycle callbacks.

## Integration Steps

### 1. Install the Library

```bash
npm install react-coachmark driver.js
```

Add peer dependencies:
```bash
npm install react react-dom
```

### 2. Setup CoachmarkProvider

Wrap your app with the provider and inject your adapters:

```jsx
import { CoachmarkProvider, defaultLogger, noopAnalytics } from 'react-coachmark';
import 'driver.js/dist/driver.css';

// Your custom implementations
const apiClient = {
  async getDetail({ coachmarkId }) {
    // Fetch from YOUR backend
    const response = await fetch(`/api/tours/${coachmarkId}`);
    return response.json();
  },
  // ... other methods
};

const domUtils = {
  checkElementReadiness: (selector) => document.querySelector(selector),
  isElementVisible: (el) => el?.offsetParent !== null,
};

export function App() {
  return (
    <CoachmarkProvider
      apiClient={apiClient}
      domUtils={domUtils}
      analytics={{ track: mixPanel.track.bind(mixPanel) }}
      logger={defaultLogger}
      onGroupStart={(group) => console.log('Tour started:', group.name)}
      onGroupComplete={(group, completed) => {
        // Handle tour completion
        // YOUR CUSTOM LOGIC HERE
      }}
      onGroupSkip={(group) => {
        // Handle tour skip
      }}
      onStepNext={(index, step) => {
        // Handle step progression
      }}
    >
      <YourApp />
    </CoachmarkProvider>
  );
}
```

### 3. Pass Mission Data via Metadata

When triggering a tour, pass YOUR mission/achievement data through metadata:

```jsx
const { triggerCoachmark } = useContext(CoachmarkContext);

// Start a mission tour
triggerCoachmark({
  coachmarkId: 'onboarding-mission',
  metadata: {
    // YOUR CUSTOM DATA
    missionId: 123,
    stampId: 456,
    coinReward: 100,
    missionName: 'Complete Onboarding',
    achievementType: 'milestone',
  }
});
```

### 4. Handle Mission Events in Lifecycle Callbacks

```jsx
<CoachmarkProvider
  // ... other props
  onGroupComplete={(group, completedScenarios) => {
    // Access your mission data
    const missionData = group.metadata;
    
    if (missionData?.missionId) {
      // YOUR CUSTOM LOGIC: Trigger mission completion
      triggerMissionEvent({
        missionId: missionData.missionId,
        stampId: missionData.stampId,
        completed: true,
      });
      
      // Add coins/points
      addCoins(missionData.coinReward);
      
      // Unlock achievement
      unlockAchievement(missionData.achievementType);
    }
  }}
  onGroupSkip={(group) => {
    const missionData = group.metadata;
    if (missionData?.missionId) {
      // YOUR CUSTOM LOGIC: Handle mission skip
      recordMissionSkip(missionData.missionId);
    }
  }}
>
```

### 5. Tour Data Structure

Your tour data (from backend) should look like:

```json
{
  "id": "onboarding-mission",
  "name": "Getting Started",
  "group_name": "Onboarding",
  "metadata": {
    "missionId": 123,
    "stampId": 456,
    "coinReward": 100
  },
  "group_scenario": [
    {
      "id": "step-1",
      "name": "Welcome",
      "scenario_id": "step-1",
      "steps": [
        {
          "element": ".header",
          "title": "Welcome!",
          "subtitle": "Let's get started",
          "position": "bottom",
          "alignment": "center"
        }
      ]
    }
  ]
}
```

## Real-World Example: Mission Integration

```jsx
import { useContext } from 'react';
import { CoachmarkContext, CoachmarkProvider } from 'react-coachmark';

function MissionFlow() {
  const { triggerCoachmark } = useContext(CoachmarkContext);

  const startMission = async (mission) => {
    triggerCoachmark({
      coachmarkId: mission.tourId,
      metadata: {
        // Pass ALL mission data through metadata
        missionId: mission.id,
        stampId: mission.stampId,
        coinReward: mission.reward,
        missionName: mission.name,
        userId: currentUser.id,
      }
    });
  };

  return (
    <button onClick={() => startMission(myMission)}>
      Start Mission
    </button>
  );
}

function AppRoot() {
  return (
    <CoachmarkProvider
      apiClient={yourApiClient}
      domUtils={yourDomUtils}
      analytics={yourAnalytics}
      onGroupComplete={(group, completed) => {
        const { missionId, stampId, coinReward } = group.metadata;

        // YOUR API CALLS
        api.completeMission(missionId);
        api.addCoins(currentUser.id, coinReward);
        api.unlockStamp(stampId);
        
        // Update UI
        showCelebration(`+${coinReward} coins!`);
        refreshUserProfile();
      }}
    >
      <MissionFlow />
    </CoachmarkProvider>
  );
}
```

## API Reference for Your Integration

### Trigger a Tour
```typescript
triggerCoachmark({
  coachmarkId: string;           // Required: which tour to run
  preview?: boolean;              // Optional: preview mode
  metadata?: Record<string, any>; // Optional: YOUR custom data
  faq_title?: string;             // Optional: FAQ tours have priority
});
```

### Lifecycle Callbacks
```typescript
onGroupStart?(group: CoachmarkGroup): void
// Fires when tour starts

onGroupComplete?(group: CoachmarkGroup, completed: string[]): void
// Fires when user completes all steps
// Access your data via: group.metadata

onGroupSkip?(group: CoachmarkGroup): void
// Fires when user skips tour
// Access your data via: group.metadata

onStepNext?(stepIndex: number, step: CoachmarkStep): void
// Fires on each step progression
```

## Key Points

✅ **The library knows nothing about missions** - That's YOUR responsibility  
✅ **Use `metadata` for custom data** - Pass whatever you need  
✅ **Use callbacks for side effects** - Update your mission state here  
✅ **Keep the library generic** - Don't modify react-coachmark for missions  
✅ **Test with real data** - Make sure your metadata structure works  

## Troubleshooting

**Tours not showing?**
- Check that tour elements exist on the page
- Verify `apiClient.getDetail()` returns valid tour data
- Check browser console for errors

**Metadata not accessible?**
- Verify you're passing metadata in `triggerCoachmark()`
- Access it via `group.metadata` in callbacks
- Log it to verify structure

**Missions not triggering?**
- Ensure `onGroupComplete()` callback is wired
- Verify your API calls are working
- Check network tab for API errors

## Next Steps

1. ✅ Install library
2. ✅ Wrap app with CoachmarkProvider
3. ✅ Implement your adapters (apiClient, domUtils, analytics)
4. ✅ Create tour data in your backend with metadata
5. ✅ Handle lifecycle callbacks for mission logic
6. ✅ Test with real missions

That's it! The library handles tour display, step progression, and overlay. You handle missions, rewards, and business logic.
