import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defaultLogger, noopAnalytics } from '../../adapters/defaults';

describe('Default Adapters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('defaultLogger', () => {
    it('should have info, warn, and error methods', () => {
      expect(defaultLogger).toHaveProperty('info');
      expect(defaultLogger).toHaveProperty('warn');
      expect(defaultLogger).toHaveProperty('error');
    });

    it('info should call console.info', () => {
      const consoleSpy = vi.spyOn(console, 'info');
      defaultLogger.info('Test', 'message');
      expect(consoleSpy).toHaveBeenCalledWith('[Test]', 'message');
      consoleSpy.mockRestore();
    });

    it('warn should call console.warn', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      defaultLogger.warn('Warning', 'test warning');
      expect(consoleSpy).toHaveBeenCalledWith('[Warning]', 'test warning');
      consoleSpy.mockRestore();
    });

    it('error should call console.error', () => {
      const consoleSpy = vi.spyOn(console, 'error');
      defaultLogger.error('Error', 'test error');
      expect(consoleSpy).toHaveBeenCalledWith('[Error]', 'test error');
      consoleSpy.mockRestore();
    });

    it('should handle multiple arguments', () => {
      const consoleSpy = vi.spyOn(console, 'info');
      defaultLogger.info('Label', 'arg1', 'arg2', { key: 'value' });
      expect(consoleSpy).toHaveBeenCalledWith('[Label]', 'arg1', 'arg2', { key: 'value' });
      consoleSpy.mockRestore();
    });
  });

  describe('noopAnalytics', () => {
    it('should have track method', () => {
      expect(noopAnalytics).toHaveProperty('track');
    });

    it('track should do nothing', () => {
      expect(() => {
        noopAnalytics.track('event', { prop: 'value' });
      }).not.toThrow();
    });

    it('track should accept any event and props', () => {
      const track = vi.fn();
      const analytics = { track };

      analytics.track('test_event', { foo: 'bar', nested: { key: 'value' } });
      expect(track).toHaveBeenCalledWith('test_event', { foo: 'bar', nested: { key: 'value' } });
    });
  });
});
