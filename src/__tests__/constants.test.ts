import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CONFIG,
  TIMEOUT_PRESETS,
  INTERVAL_PRESETS,
  CLEANUP_DELAYS,
  LOADING_SELECTORS,
} from '../context/coachmark/constants';

describe('Constants', () => {
  describe('DEFAULT_CONFIG', () => {
    it('should have driver.js config properties', () => {
      expect(DEFAULT_CONFIG).toHaveProperty('disableActiveInteraction');
      expect(DEFAULT_CONFIG).toHaveProperty('popoverClass');
      expect(DEFAULT_CONFIG).toHaveProperty('overlayColor');
      expect(DEFAULT_CONFIG).toHaveProperty('showButtons');
    });

    it('should have expected values', () => {
      expect(DEFAULT_CONFIG.disableActiveInteraction).toBe(true);
      expect(DEFAULT_CONFIG.overlayOpacity).toBe(0.6);
      expect(Array.isArray(DEFAULT_CONFIG.showButtons)).toBe(true);
    });
  });

  describe('TIMEOUT_PRESETS', () => {
    it('should have all required timeout presets', () => {
      expect(TIMEOUT_PRESETS).toHaveProperty('instant');
      expect(TIMEOUT_PRESETS).toHaveProperty('quick');
      expect(TIMEOUT_PRESETS).toHaveProperty('safe');
      expect(TIMEOUT_PRESETS).toHaveProperty('normal');
      expect(TIMEOUT_PRESETS).toHaveProperty('patient');
      expect(TIMEOUT_PRESETS).toHaveProperty('overlay');
      expect(TIMEOUT_PRESETS).toHaveProperty('fullReady');
    });

    it('should have timeout values in logical order', () => {
      expect(TIMEOUT_PRESETS.instant).toBeLessThan(TIMEOUT_PRESETS.safe);
      expect(TIMEOUT_PRESETS.safe).toBeLessThan(TIMEOUT_PRESETS.quick);
      expect(TIMEOUT_PRESETS.quick).toBeLessThan(TIMEOUT_PRESETS.normal);
      expect(TIMEOUT_PRESETS.normal).toBeLessThan(TIMEOUT_PRESETS.patient);
      expect(TIMEOUT_PRESETS.patient).toBeLessThan(TIMEOUT_PRESETS.overlay);
      expect(TIMEOUT_PRESETS.overlay).toBeLessThan(TIMEOUT_PRESETS.fullReady);
    });

    it('should have numeric values', () => {
      Object.values(TIMEOUT_PRESETS).forEach((value) => {
        expect(typeof value).toBe('number');
        expect(value).toBeGreaterThan(0);
      });
    });
  });

  describe('INTERVAL_PRESETS', () => {
    it('should have required interval presets', () => {
      expect(INTERVAL_PRESETS).toHaveProperty('fast');
      expect(INTERVAL_PRESETS).toHaveProperty('normal');
      expect(INTERVAL_PRESETS).toHaveProperty('slow');
    });

    it('should have numeric values', () => {
      Object.values(INTERVAL_PRESETS).forEach((value) => {
        expect(typeof value).toBe('number');
        expect(value).toBeGreaterThan(0);
      });
    });
  });

  describe('CLEANUP_DELAYS', () => {
    it('should have required cleanup delays', () => {
      expect(CLEANUP_DELAYS).toHaveProperty('driverDOM');
      expect(CLEANUP_DELAYS).toHaveProperty('domStabilization');
      expect(CLEANUP_DELAYS).toHaveProperty('queueProcessing');
      expect(CLEANUP_DELAYS).toHaveProperty('faqInterrupt');
    });

    it('should have numeric values', () => {
      Object.values(CLEANUP_DELAYS).forEach((value) => {
        expect(typeof value).toBe('number');
        expect(value).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('LOADING_SELECTORS', () => {
    it('should be an array of selectors', () => {
      expect(Array.isArray(LOADING_SELECTORS)).toBe(true);
      expect(LOADING_SELECTORS.length).toBeGreaterThan(0);
    });

    it('should contain string selectors', () => {
      LOADING_SELECTORS.forEach((selector) => {
        expect(typeof selector).toBe('string');
        expect(selector.length).toBeGreaterThan(0);
      });
    });
  });
});
