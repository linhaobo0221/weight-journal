import { describe, expect, it } from 'vitest';

import { calculateEstimatedBmi } from './calculateEstimatedBmi';
import { resolveAppLocale } from './i18n';
import {
  convertDisplayWeightToKilograms,
  formatWeightDelta,
  formatWeightValue,
  formatWeightWithUnit,
  getAvailableWeightUnits,
  getEffectiveWeightUnit,
  isValidDisplayWeightInput,
} from './weightUnits';

describe('weight units follow the current App language', () => {
  it.each([
    ['zh-CN', 'en', ['kg', 'lb']],
    ['zh-CN', 'ja', ['kg', 'lb']],
    ['ja', 'zh-CN', ['kg', 'jin', 'lb']],
    ['en', 'zh-CN', ['kg', 'jin', 'lb']],
    ['zh-Hant', 'system', ['kg', 'jin', 'lb']],
    ['ja', 'system', ['kg', 'lb']],
    ['fr', 'system', ['kg', 'lb']],
  ] as const)('uses the %s system and %s preference', (systemLanguage, preference, units) => {
    const locale = resolveAppLocale(systemLanguage, preference);
    expect(getAvailableWeightUnits(locale)).toEqual(units);
    expect(getEffectiveWeightUnit('jin', locale)).toBe(locale === 'zh-CN' ? 'jin' : 'kg');
  });

  it('retains kg and lb when the App language changes', () => {
    for (const locale of ['zh-CN', 'ja', 'en'] as const) {
      expect(getEffectiveWeightUnit('kg', locale)).toBe('kg');
      expect(getEffectiveWeightUnit('lb', locale)).toBe('lb');
    }
  });

  it('temporarily displays kg for a stored jin choice without changing the record or BMI', () => {
    const record = { weight: '61.8', heightCmSnapshot: '170.0' };
    const displays = (['zh-CN', 'en', 'ja', 'zh-CN'] as const).map((locale) => {
      const unit = getEffectiveWeightUnit('jin', locale);
      expect(calculateEstimatedBmi(record)).toBe('21.4');
      return formatWeightWithUnit(record.weight, unit);
    });
    expect(displays).toEqual(['123.6 斤', '61.8 kg', '61.8 kg', '123.6 斤']);
    expect(record).toEqual({ weight: '61.8', heightCmSnapshot: '170.0' });
  });
});

describe('weight conversion and display boundaries', () => {
  it('keeps kilogram precision when converting pounds and rounds only at display', () => {
    expect(convertDisplayWeightToKilograms('100', 'lb')).toBe('45.3592');
    expect(formatWeightValue('45.3592', 'lb')).toBe('100.0');
    expect(convertDisplayWeightToKilograms('123.6', 'jin')).toBe('61.8');
    expect(convertDisplayWeightToKilograms('58.', 'kg')).toBe('58.0');
    expect(formatWeightWithUnit('61.8', 'lb')).toBe('136.2 lb');
  });

  it('accepts one decimal at input but rejects empty, zero and malformed values', () => {
    for (const value of ['1', '1.', '1.1', '999.9', '001.2']) {
      expect(isValidDisplayWeightInput(value, 'kg')).toBe(true);
    }
    for (const value of ['', '0', '0.0', '1.11', '-1', '1e2', ' 1 ', '1000', 'Infinity', '.1']) {
      expect(isValidDisplayWeightInput(value, 'kg')).toBe(false);
    }
    for (const value of ['', '0', '-1', 'NaN', 'Infinity']) {
      expect(() => convertDisplayWeightToKilograms(value, 'kg')).toThrow('Invalid weight value');
    }
  });

  it('retains signed deltas even when one-decimal display rounds their magnitude to zero', () => {
    expect(formatWeightDelta(0.01, 'kg')).toBe('+0.0 kg');
    expect(formatWeightDelta(-0.01, 'kg')).toBe('−0.0 kg');
    expect(formatWeightDelta(0, 'kg')).toBe('0.0 kg');
    expect(formatWeightDelta(-0.6, 'jin')).toBe('−1.2 斤');
    expect(() => formatWeightValue('invalid', 'kg')).toThrow('Invalid weight value');
  });
});
