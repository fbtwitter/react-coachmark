import { describe, it, expect } from 'vitest';
import type {
  CoachmarkLogger,
  CoachmarkAnalytics,
  CoachmarkDOMUtils,
  CoachmarkAPIClient,
  CoachmarkGroup,
  CoachmarkScenarioData,
  CoachmarkStep,
  CoachmarkProviderProps,
  TriggerCoachmarkOptions,
  CoachmarkContextValue,
  CoachmarkOverlayProps,
} from '../types/index';

describe('Type Definitions', () => {
  describe('CoachmarkLogger', () => {
    it('should define logger interface', () => {
      const logger: CoachmarkLogger = {
        info: (label, ...args) => {},
        warn: (label, ...args) => {},
        error: (label, ...args) => {},
      };

      expect(logger).toHaveProperty('info');
      expect(logger).toHaveProperty('warn');
      expect(logger).toHaveProperty('error');
    });
  });

  describe('CoachmarkAnalytics', () => {
    it('should define analytics interface', () => {
      const analytics: CoachmarkAnalytics = {
        track: (event, props) => {},
      };

      expect(analytics).toHaveProperty('track');
    });
  });

  describe('CoachmarkDOMUtils', () => {
    it('should define DOM utils interface', () => {
      const domUtils: CoachmarkDOMUtils = {
        checkElementReadiness: (selector, opts) => null,
        isElementVisible: (el) => true,
      };

      expect(domUtils).toHaveProperty('checkElementReadiness');
      expect(domUtils).toHaveProperty('isElementVisible');
    });

    it('should support optional getDeviceSignature', () => {
      const domUtils: CoachmarkDOMUtils = {
        checkElementReadiness: (selector, opts) => null,
        isElementVisible: (el) => true,
        getDeviceSignature: async () => 'signature',
      };

      expect(domUtils).toHaveProperty('getDeviceSignature');
    });
  });

  describe('CoachmarkAPIClient', () => {
    it('should define API client interface', () => {
      const apiClient: CoachmarkAPIClient = {
        getDetail: async (params) => ({ data: {} as any }),
        getPreview: async (params) => ({ data: {} as any }),
        getScenario: async (params) => ({ data: {} as any }),
        completeScenario: async (params) => {},
        skipScenario: async (params) => {},
        tsmActionTrigger: async (params) => {},
      };

      expect(apiClient).toHaveProperty('getDetail');
      expect(apiClient).toHaveProperty('getPreview');
      expect(apiClient).toHaveProperty('getScenario');
      expect(apiClient).toHaveProperty('completeScenario');
      expect(apiClient).toHaveProperty('skipScenario');
      expect(apiClient).toHaveProperty('tsmActionTrigger');
    });

    it('should support optional triggerMissionEvent', () => {
      const apiClient: CoachmarkAPIClient = {
        getDetail: async (params) => ({ data: {} as any }),
        getPreview: async (params) => ({ data: {} as any }),
        getScenario: async (params) => ({ data: {} as any }),
        completeScenario: async (params) => {},
        skipScenario: async (params) => {},
        tsmActionTrigger: async (params) => {},
        triggerMissionEvent: async (params) => {},
      };

      expect(apiClient).toHaveProperty('triggerMissionEvent');
    });
  });

  describe('CoachmarkStep', () => {
    it('should define step interface', () => {
      const step: CoachmarkStep = {
        element: '.button',
        step: 1,
        title: 'Click me',
        subtitle: 'Step description',
        position: 'bottom',
        alignment: 'center',
      };

      expect(step.element).toBe('.button');
      expect(step.title).toBe('Click me');
    });

    it('should support optional fields', () => {
      const step: CoachmarkStep = {
        title: 'Step',
        subtitle: 'Description',
      };

      expect(step.element).toBeUndefined();
      expect(step.step).toBeUndefined();
    });
  });

  describe('CoachmarkScenarioData', () => {
    it('should define scenario interface', () => {
      const scenario: CoachmarkScenarioData = {
        id: '1',
        name: 'Scenario',
        scenario_id: '1',
        steps: [],
      };

      expect(scenario.id).toBe('1');
      expect(scenario.name).toBe('Scenario');
      expect(Array.isArray(scenario.steps)).toBe(true);
    });
  });

  describe('CoachmarkGroup', () => {
    it('should define group interface', () => {
      const group: CoachmarkGroup = {
        id: '1',
        name: 'Tour',
        group_scenario: [],
      };

      expect(group.id).toBe('1');
      expect(group.name).toBe('Tour');
      expect(Array.isArray(group.group_scenario)).toBe(true);
    });

    it('should support optional fields', () => {
      const group: CoachmarkGroup = {
        id: '1',
        name: 'Tour',
        group_scenario: [],
        isFAQ: true,
        faq_title: 'FAQ Title',
        isMissionCoachmark: true,
      };

      expect(group.isFAQ).toBe(true);
      expect(group.faq_title).toBe('FAQ Title');
      expect(group.isMissionCoachmark).toBe(true);
    });
  });

  describe('TriggerCoachmarkOptions', () => {
    it('should define trigger options interface', () => {
      const options: TriggerCoachmarkOptions = {
        coachmarkId: '1',
      };

      expect(options.coachmarkId).toBe('1');
    });

    it('should support all optional fields', () => {
      const options: TriggerCoachmarkOptions = {
        coachmarkId: '1',
        preview: true,
        data: { custom: 'data' },
        faq_title: 'FAQ',
        metadata: { key: 'value' },
      };

      expect(options.preview).toBe(true);
      expect(options.metadata).toEqual({ key: 'value' });
    });
  });

  describe('CoachmarkOverlayProps', () => {
    it('should define overlay props interface', () => {
      const props: CoachmarkOverlayProps = {
        isOpen: true,
        onContinue: () => {},
        onSkip: () => {},
        metadata: {},
      };

      expect(props.isOpen).toBe(true);
      expect(typeof props.onContinue).toBe('function');
      expect(typeof props.onSkip).toBe('function');
      expect(props.metadata).toEqual({});
    });
  });

  describe('CoachmarkProviderProps', () => {
    it('should define provider props interface', () => {
      const props: CoachmarkProviderProps = {
        children: null,
        apiClient: {} as any,
        domUtils: {} as any,
      };

      expect(props).toHaveProperty('children');
      expect(props).toHaveProperty('apiClient');
      expect(props).toHaveProperty('domUtils');
    });

    it('should support optional properties', () => {
      const props: CoachmarkProviderProps = {
        children: null,
        apiClient: {} as any,
        domUtils: {} as any,
        analytics: { track: () => {} },
        logger: { info: () => {}, warn: () => {}, error: () => {} },
        onGroupStart: (group) => {},
        onGroupComplete: (group, completed) => {},
        onGroupSkip: (group) => {},
        onStepNext: (index, step) => {},
        renderOverlay: (props) => null,
      };

      expect(props.analytics).toBeDefined();
      expect(props.logger).toBeDefined();
      expect(props.onGroupStart).toBeDefined();
    });
  });

  describe('CoachmarkContextValue', () => {
    it('should define context value interface', () => {
      const value: CoachmarkContextValue = {
        loading: false,
        error: null,
        isComplete: false,
        isPreviewMode: false,
        setIsPreviewMode: () => {},
        groupData: null,
        currentScenario: undefined,
        triggerCoachmark: async () => {},
        skipGroup: () => {},
        driver: null,
        queueLength: 0,
        currentRunningGroup: null,
        hasInterruptedItem: false,
      };

      expect(value).toHaveProperty('loading');
      expect(value).toHaveProperty('isComplete');
      expect(value).toHaveProperty('triggerCoachmark');
    });
  });
});
