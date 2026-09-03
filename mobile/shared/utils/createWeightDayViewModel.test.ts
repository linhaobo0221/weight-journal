import { describe, expect, it } from 'vitest';

import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { AppLocale } from '@/shared/constants/translations';
import { createTestWeight } from '@/test/fixtures/appData';

import { createWeightDayViewModel } from './createWeightDayViewModel';
import { translate } from './i18n';

const records = {
  morningRecord: createTestWeight('61.8'),
  eveningRecord: createTestWeight('62.4', {
    heightCmSnapshot: '180.0',
    recordedAt: new Date('2026-09-03T12:30:00Z'),
  }),
  previousEveningRecord: createTestWeight('62.0'),
};
function context(locale: AppLocale, weightUnit: AppWeightUnit = 'kg') {
  return { locale, weightUnit, timeZone: 'Asia/Tokyo', t: translate.bind(null, locale) };
}

describe('weight record presentation shared by today and history', () => {
  it.each([
    ['zh-CN', '推测 BMI 21.4', '录入时身高 170.0 cm'],
    ['ja', '推定 BMI 21.4', '記録時の身長 170.0 cm'],
    ['en', 'Estimated BMI 21.4', 'Height at entry 170.0 cm'],
  ] as const)('keeps %s text and each entry’s original height', (locale, bmi, height) => {
    const model = createWeightDayViewModel(records, context(locale));
    expect(model.morning).toEqual({
      estimatedBmi: '21.4',
      estimatedBmiText: bmi,
      heightAtEntryText: height,
      timeLabel: '10:00',
      weightKilograms: '61.8',
      weightValue: '61.8',
    });
    expect(model.evening).toMatchObject({ estimatedBmi: '19.3', timeLabel: '21:30' });
    expect(model.sameDay).toEqual({ tone: 'increase', value: '+0.6 kg' });
    expect(model.overnight).toEqual({ tone: 'decrease', value: '−0.2 kg' });
  });

  it.each([
    ['jin', '123.6', '+1.2 斤', '−0.4 斤'],
    ['lb', '136.2', '+1.3 lb', '−0.4 lb'],
  ] as const)(
    'converts %s only for weight display, never BMI',
    (unit, weight, sameDay, overnight) => {
      const model = createWeightDayViewModel(records, context('zh-CN', unit));
      expect(model.morning).toMatchObject({
        weightValue: weight,
        weightKilograms: '61.8',
        estimatedBmi: '21.4',
      });
      expect(model.sameDay.value).toBe(sameDay);
      expect(model.overnight.value).toBe(overnight);
    },
  );

  it.each([
    ['zh-CN', '推测 BMI 未计算', '未保存当时身高'],
    ['ja', '推定 BMI 未算出', '記録時の身長なし'],
    ['en', 'Estimated BMI —', 'Height at entry not set'],
  ] as const)('keeps missing-height and missing-period states in %s', (locale, bmi, height) => {
    const model = createWeightDayViewModel(
      {
        morningRecord: createTestWeight('61.8', { heightCmSnapshot: null }),
        eveningRecord: null,
        previousEveningRecord: null,
      },
      context(locale),
    );
    expect(model.morning).toMatchObject({
      estimatedBmi: null,
      estimatedBmiText: bmi,
      heightAtEntryText: height,
    });
    expect(model.evening).toBeNull();
    expect(model.sameDay).toEqual({ tone: 'neutral', value: '—' });
    expect(model.overnight).toEqual({ tone: 'neutral', value: '—' });
  });

  it('shows an even-weight comparison as zero and never substitutes evening for missing morning', () => {
    const equalWeight = createTestWeight('62.4');
    const equalModel = createWeightDayViewModel(
      { ...records, morningRecord: equalWeight },
      context('en'),
    );
    expect(equalModel.sameDay).toEqual({ tone: 'neutral', value: '0.0 kg' });
    const eveningOnly = createWeightDayViewModel(
      { ...records, morningRecord: null },
      context('en'),
    );
    expect(eveningOnly.morning).toBeNull();
    expect(eveningOnly.sameDay.value).toBe('—');
    expect(eveningOnly.overnight.value).toBe('—');
  });

  it('formats the recording instant in the current device zone without changing stored facts', () => {
    const before = structuredClone(records);
    const model = createWeightDayViewModel(records, {
      ...context('en'),
      timeZone: 'America/Los_Angeles',
    });
    expect(model.morning?.timeLabel).toBe('18:00');
    expect(model.evening?.timeLabel).toBe('05:30');
    expect(records).toEqual(before);
  });
});
