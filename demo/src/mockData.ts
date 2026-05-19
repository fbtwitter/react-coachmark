import type { CoachmarkGroup } from 'react-coachmark';

export const mockTours: CoachmarkGroup[] = [
  {
    id: 'onboarding',
    name: 'Getting Started Tutorial',
    group_name: 'Onboarding',
    group_scenario: [
      {
        id: 'scenario-1',
        name: 'Welcome',
        scenario_id: 'scenario-1',
        steps: [
          {
            element: '.header',
            title: '👋 Welcome to React Coachmark!',
            subtitle:
              'This interactive demo will guide you through the key features of react-coachmark.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'scenario-2',
        name: 'Features',
        scenario_id: 'scenario-2',
        steps: [
          {
            element: '.feature-grid',
            title: '🎯 Feature Cards',
            subtitle:
              'Each card demonstrates a different tour type. Click their buttons to trigger tours!',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'scenario-3',
        name: 'Controls',
        scenario_id: 'scenario-3',
        steps: [
          {
            element: '.controls-section',
            title: '⚙️ Quick Controls',
            subtitle:
              'Use these buttons to trigger tours, preview mode, and manage the current tour.',
            position: 'top',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'scenario-4',
        name: 'Next Steps',
        scenario_id: 'scenario-4',
        steps: [
          {
            element: '.info-section',
            title: '📚 Learn More',
            subtitle:
              'Read the documentation below to understand adapters, metadata, and lifecycle callbacks.',
            position: 'top',
            alignment: 'center',
          },
        ],
      },
    ],
  },

  {
    id: 'api-tour',
    name: 'API & Adapters Guide',
    group_name: 'API Tour',
    group_scenario: [
      {
        id: 'api-1',
        name: 'API Client',
        scenario_id: 'api-1',
        steps: [
          {
            element: '.main-content',
            title: '🔌 API Client Adapter',
            subtitle:
              'The CoachmarkAPIClient is an injectable adapter that fetches tour data. You implement it to connect to your backend.',
            position: 'center',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'api-2',
        name: 'DOM Utils',
        scenario_id: 'api-2',
        steps: [
          {
            element: '.feature-grid',
            title: '🎯 DOM Utils Adapter',
            subtitle:
              'CoachmarkDOMUtils provides element detection. Customize it for your app\'s DOM structure.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'api-3',
        name: 'Analytics',
        scenario_id: 'api-3',
        steps: [
          {
            element: '.controls-section',
            title: '📊 Analytics Adapter',
            subtitle:
              'Track tour events with your analytics system. Inject any provider: Mixpanel, Google Analytics, etc.',
            position: 'top',
            alignment: 'center',
          },
        ],
      },
    ],
  },

  {
    id: 'actions-demo',
    name: 'Step Actions Demo',
    group_name: 'Actions Tour',
    group_scenario: [
      {
        id: 'actions-1',
        name: 'Click Action',
        scenario_id: 'actions-1',
        steps: [
          {
            element: '.feature-card:first-child',
            title: '🖱️ Click Action',
            subtitle: 'Steps can include click actions. The tour can automatically click elements.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'actions-2',
        name: 'Input Action',
        scenario_id: 'actions-2',
        steps: [
          {
            element: '.feature-card:nth-child(2)',
            title: '⌨️ Input Action',
            subtitle:
              'Tours can fill form fields automatically. Useful for guided data entry flows.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'actions-3',
        name: 'Navigate Action',
        scenario_id: 'actions-3',
        steps: [
          {
            element: '.feature-card:nth-child(3)',
            title: '🔀 Navigate Action',
            subtitle:
              'Tours can navigate to different pages. Perfect for multi-page onboarding flows.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'actions-4',
        name: 'Drawer Actions',
        scenario_id: 'actions-4',
        steps: [
          {
            element: '.feature-card:nth-child(4)',
            title: '🎪 Open/Close Drawer',
            subtitle:
              'Tours can trigger opening and closing of drawers. Great for contextual information.',
            position: 'bottom',
            alignment: 'center',
          },
        ],
      },
    ],
  },

  {
    id: 'faq',
    name: 'FAQ: Configuration',
    isFAQ: true,
    faq_title: 'How to Configure Tours?',
    group_scenario: [
      {
        id: 'faq-1',
        name: 'Configuration Basics',
        scenario_id: 'faq-1',
        steps: [
          {
            element: '.info-section',
            title: '⚙️ Configuration Guide',
            subtitle:
              'Tours are configured by passing data to triggerCoachmark(). Learn about metadata, callbacks, and more below.',
            position: 'top',
            alignment: 'center',
          },
        ],
      },
      {
        id: 'faq-2',
        name: 'Metadata',
        scenario_id: 'faq-2',
        steps: [
          {
            element: '.status-grid',
            title: '📋 Metadata Passing',
            subtitle:
              'Pass custom data through tours via metadata. Access it in lifecycle callbacks for context-specific handling.',
            position: 'top',
            alignment: 'center',
          },
        ],
      },
    ],
  },
];
