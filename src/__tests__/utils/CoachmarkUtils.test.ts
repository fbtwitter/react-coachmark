import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupDriverDOM,
  prepareCoachmark,
  mergeScenarioConfig,
  mapStepsToDriver,
  findNextValidStep,
  cleanupAllTimeouts,
  getActiveTimeoutCount,
} from '../../context/coachmark/CoachmarkUtils';

describe('CoachmarkUtils', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
  });

  afterEach(() => {
    cleanupAllTimeouts();
  });

  describe('cleanupDriverDOM', () => {
    it('should remove driver overlay and popover elements', async () => {
      const overlay = document.createElement('div');
      overlay.className = 'driver-overlay';
      document.body.appendChild(overlay);

      const popover = document.createElement('div');
      popover.className = 'driver-popover';
      document.body.appendChild(popover);

      expect(document.querySelector('.driver-overlay')).toBeTruthy();
      expect(document.querySelector('.driver-popover')).toBeTruthy();

      await cleanupDriverDOM();

      expect(document.querySelector('.driver-overlay')).toBeFalsy();
      expect(document.querySelector('.driver-popover')).toBeFalsy();
    });

    it('should remove driver CSS classes from body', async () => {
      document.body.classList.add('driver-active', 'driver-fade');
      expect(document.body.className).toContain('driver-active');
      expect(document.body.className).toContain('driver-fade');

      await cleanupDriverDOM();

      expect(document.body.className).not.toContain('driver-active');
      expect(document.body.className).not.toContain('driver-fade');
    });

    it('should optionally remove modal classes', async () => {
      document.body.classList.add('ReactModal__Body--open');
      await cleanupDriverDOM(0, true);
      expect(document.body.className).not.toContain('ReactModal__Body--open');
    });

    it('should handle delay parameter', async () => {
      const start = Date.now();
      await cleanupDriverDOM(50);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(50);
    });
  });

  describe('prepareCoachmark', () => {
    it('should prepare basic coachmark data', () => {
      const groupDetail = {
        id: '123',
        name: 'Test Tour',
      };

      const result = prepareCoachmark(groupDetail, false);

      expect(result.group_id).toBe('123');
      expect(result.group_name).toBe('Test Tour');
      expect(result.method).toBe('manual');
    });

    it('should mark preview tours correctly', () => {
      const groupDetail = { id: '123', name: 'Test' };
      const result = prepareCoachmark(groupDetail, true);
      expect(result.method).toBe('preview');
    });

    it('should include TSM data when present', () => {
      const groupDetail = {
        id: '123',
        name: 'Test',
        tsm_id: 'tsm_456',
        tsm_name: 'TSM Test',
        osem_audience_id: 'aud_789',
        osem_audience_name: 'Audience Test',
      };

      const result = prepareCoachmark(groupDetail, false);
      expect(result.method).toBe('tsm');
      expect(result.tsm_id).toBe('tsm_456');
      expect(result.tsm_name).toBe('TSM Test');
      expect(result.osem_audience_id).toBe('aud_789');
      expect(result.osem_audience_name).toBe('Audience Test');
    });
  });

  describe('mergeScenarioConfig', () => {
    it('should merge scenario data with default config', () => {
      const scenarioData = {
        button_next: 'Next',
        button_complete: 'Done',
        button_skip: 'Skip',
      };
      const groupRules = {};

      const result = mergeScenarioConfig(scenarioData, groupRules);

      expect(result.nextBtnText).toBe('Next');
      expect(result.doneBtnText).toBe('Done');
      expect(result.skipBtnText).toBe('Skip');
    });

    it('should use default button texts when not provided', () => {
      const result = mergeScenarioConfig({}, {});
      expect(result.nextBtnText).toBe('Lanjut');
      expect(result.doneBtnText).toBe('Selesai');
      expect(result.skipBtnText).toBe('Lewati');
    });

    it('should handle skip rules', () => {
      const result1 = mergeScenarioConfig({}, { rule_skip: '1' });
      expect(result1.skipSilently).toBe(true);

      const result2 = mergeScenarioConfig({}, { rule_skip: '2' });
      expect(result2.skipMissing).toBe(true);
    });

    it('should handle celebration flag', () => {
      const result = mergeScenarioConfig(
        { celebration_on_complete: '1' },
        {}
      );
      expect(result.showCelebration).toBe(true);
    });
  });

  describe('mapStepsToDriver', () => {
    it('should map steps to driver format', () => {
      const steps = [
        {
          element: 'button',
          title: 'Click me',
          subtitle: 'Step 1',
          position: 'bottom',
          alignment: 'center',
        },
      ];

      const result = mapStepsToDriver(steps);

      expect(result).toHaveLength(1);
      expect(result[0].element).toBe('.button');
      expect(result[0].popover.title).toBe('Click me');
      expect(result[0].popover.description).toBe('Step 1');
      expect(result[0].popover.side).toBe('bottom');
    });

    it('should preserve class and id selectors', () => {
      const steps = [
        { element: '.my-class', title: 'Test' },
        { element: '#my-id', title: 'Test' },
      ];

      const result = mapStepsToDriver(steps);

      expect(result[0].element).toBe('.my-class');
      expect(result[1].element).toBe('#my-id');
    });

    it('should handle missing optional fields', () => {
      const steps = [{ title: 'Step' }];
      const result = mapStepsToDriver(steps);

      expect(result[0].element).toBeUndefined();
      expect(result[0].popover.side).toBe('bottom');
      expect(result[0].popover.align).toBe('center');
    });
  });

  describe('findNextValidStep', () => {
    it('should find next valid step with element', () => {
      const container = document.createElement('div');
      const step1 = document.createElement('div');
      step1.id = 'step1';
      container.appendChild(step1);
      document.body.appendChild(container);

      const steps = [
        { element: '#step-missing' },
        { element: '#step1' },
        { element: '#step2' },
      ];

      const result = findNextValidStep(steps, 0);
      expect(result).toBe(1);
    });

    it('should skip steps without element requirement', () => {
      const steps = [
        { element: '#missing' },
        { title: 'No element required' },
        { element: '#missing2' },
      ];

      const result = findNextValidStep(steps, 0);
      expect(result).toBe(1);
    });

    it('should return null when no valid steps found', () => {
      const steps = [
        { element: '#missing1' },
        { element: '#missing2' },
      ];

      const result = findNextValidStep(steps, 0);
      expect(result).toBeNull();
    });

    it('should not search backwards', () => {
      const container = document.createElement('div');
      const step0 = document.createElement('div');
      step0.id = 'step0';
      container.appendChild(step0);
      document.body.appendChild(container);

      const steps = [
        { element: '#step0' },
        { element: '#step1' },
      ];

      const result = findNextValidStep(steps, 0);
      expect(result).toBeNull();
    });
  });

  describe('Timeout management', () => {
    it('should track active timeouts', () => {
      expect(getActiveTimeoutCount()).toBe(0);
      cleanupAllTimeouts();
      expect(getActiveTimeoutCount()).toBe(0);
    });

    it('should cleanup all timeouts', () => {
      cleanupAllTimeouts();
      expect(getActiveTimeoutCount()).toBe(0);
    });
  });
});
