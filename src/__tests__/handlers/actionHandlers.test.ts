import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  parseBaseConfig,
  executePreAction,
  createActionHandler,
} from '../../context/coachmark/handlers/actionHandlers';
import { TIMEOUT_PRESETS } from '../../context/coachmark/constants';

describe('Action Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('parseBaseConfig', () => {
    it('should merge config with defaults', () => {
      const config = { wait_after: 500 };
      const result = parseBaseConfig(config);

      expect(result.timeout).toBe(TIMEOUT_PRESETS.patient);
      expect(result.wait_before).toBe(0);
      expect(result.wait_after).toBe(500);
      expect(result.wait_for_loading).toBe(true);
    });

    it('should override default values', () => {
      const config = {
        timeout: 5000,
        wait_before: 100,
        wait_after: 200,
      };
      const result = parseBaseConfig(config);

      expect(result.timeout).toBe(5000);
      expect(result.wait_before).toBe(100);
      expect(result.wait_after).toBe(200);
    });

    it('should set wait_for from nextElementValidation', () => {
      const config = {};
      const nextElementValidation = { selector: '.next-element' };
      const result = parseBaseConfig(config, nextElementValidation);

      expect(result.wait_for).toBe('.next-element');
      expect(result.wait_for_next_element).toBe(true);
    });

    it('should not override existing wait_for', () => {
      const config = { wait_for: '.custom-element' };
      const nextElementValidation = { selector: '.next-element' };
      const result = parseBaseConfig(config, nextElementValidation);

      expect(result.wait_for).toBe('.custom-element');
      expect(result.wait_for_next_element).toBeUndefined();
    });
  });

  describe('executePreAction', () => {
    it('should not delay when wait_before is 0', async () => {
      const config = parseBaseConfig({ wait_before: 0 });
      const start = Date.now();
      await executePreAction(config);
      const elapsed = Date.now() - start;

      expect(elapsed).toBeLessThan(50);
    });

    it('should delay when wait_before is set', async () => {
      const config = parseBaseConfig({ wait_before: 100 });
      const start = Date.now();
      await executePreAction(config);
      const elapsed = Date.now() - start;

      expect(elapsed).toBeGreaterThanOrEqual(100);
    });
  });

  describe('createActionHandler', () => {
    it('should return processAction and processPropertiesOnNext functions', () => {
      const navigate = vi.fn();
      const handler = createActionHandler(navigate);

      expect(handler).toHaveProperty('processAction');
      expect(handler).toHaveProperty('processPropertiesOnNext');
    });

    it('should mark isIntentionalNav when processing actions', async () => {
      const navigate = vi.fn();
      const isIntentionalNavRef = { current: false };
      const handler = createActionHandler(navigate, isIntentionalNavRef);

      const config = { action: 'unknown' };
      await handler.processAction(config, null, null, null);

      expect(isIntentionalNavRef.current).toBe(true);
    });

    it('processPropertiesOnNext should process single action', async () => {
      const navigate = vi.fn();
      const handler = createActionHandler(navigate);

      // Mock the action handler functions
      const properties = { action: 'click' };
      const result = await handler.processPropertiesOnNext(properties, null, null, null);

      // Click action is processed, so handled should be true (but success depends on implementation)
      expect(result).toHaveProperty('handled');
      expect(result).toHaveProperty('success');
    });

    it('processPropertiesOnNext should handle multiple actions', async () => {
      const navigate = vi.fn();
      const handler = createActionHandler(navigate);

      const properties = {
        actions: [
          { action: 'click' },
          { action: 'wait' },
        ],
      };

      const result = await handler.processPropertiesOnNext(properties, null, null, null);

      expect(result).toHaveProperty('handled');
      expect(result).toHaveProperty('success');
    });

    it('processPropertiesOnNext should return handled false when no properties', async () => {
      const navigate = vi.fn();
      const handler = createActionHandler(navigate);

      const properties = {};
      const result = await handler.processPropertiesOnNext(properties, null, null, null);

      expect(result.handled).toBe(false);
    });
  });
});
