import { describe, expect, it } from 'vitest';

import { createSettingsGoalViewModel } from '@/features/settings/utils/createSettingsGoalViewModel';
import { createTodayGoalViewModel } from '@/features/today/utils/createTodayGoalViewModel';
import type { AppGoalProgressSnapshot } from '@/infra/app-data/appDataTypes';
import { createTestSettings, createTestWeight } from '@/test/fixtures/appData';

import { translate } from './i18n';

function snapshot(
  targetWeight: string | null = '60.0',
  currentWeight: string | null = '65.0',
): AppGoalProgressSnapshot {
  return {
    settings: createTestSettings({ targetWeight }),
    firstWeightRecord: currentWeight === null ? null : createTestWeight('70.0'),
    latestWeightRecord: currentWeight === null ? null : createTestWeight(currentWeight),
  };
}

describe('goal presentation preserves the distinct today and settings wording', () => {
  it.each([
    ['zh-CN', '还差 5.0 kg'],
    ['ja', 'あと 5.0 kg'],
    ['en', 'Remaining 5.0 kg'],
  ] as const)('presents progress in %s', (locale, remaining) => {
    const t = translate.bind(null, locale);
    expect(createTodayGoalViewModel(snapshot(), 'kg', t)).toEqual({
      goalProgressPercent: 50,
      goalProgressValue: '50%',
      goalStatusText: remaining,
      goalWeightValue: '60.0 kg',
    });
    expect(createSettingsGoalViewModel(snapshot(), 'kg', t)).toMatchObject({
      currentWeightText: '65.0 kg',
      targetWeightText: '60.0 kg',
      goalProgressPercent: 50,
      goalProgressText: '50%',
      goalRemainingText: remaining,
    });
  });

  it('does not imply progress when the goal or the first record is missing', () => {
    const t = translate.bind(null, 'en');
    expect(createTodayGoalViewModel(snapshot(null, null), 'kg', t)).toEqual({
      goalProgressPercent: null,
      goalProgressValue: '—',
      goalStatusText: 'Set goal weight',
      goalWeightValue: 'Not set',
    });
    expect(createSettingsGoalViewModel(snapshot(null, null), 'kg', t)).toEqual({
      currentWeightText: '—',
      targetWeightText: 'Not set',
      goalProgressPercent: null,
      goalProgressText: '—',
      goalRemainingText: 'Remaining Not set',
      goalAccessibilityLabel:
        'Goal weight, Current —, Goal Not set, Set a goal weight to track progress, Edit',
    });
    expect(createTodayGoalViewModel(snapshot('60', null), 'kg', t).goalStatusText).toBe(
      'Log your weight to see progress',
    );
    expect(createSettingsGoalViewModel(snapshot('60', null), 'kg', t).goalRemainingText).toBe(
      'Log a weight to calculate progress',
    );
  });

  it('formats values in pounds while progress remains derived from kilogram facts', () => {
    const t = translate.bind(null, 'en');
    expect(createTodayGoalViewModel(snapshot(), 'lb', t)).toEqual({
      goalProgressPercent: 50,
      goalProgressValue: '50%',
      goalStatusText: 'Remaining 11.0 lb',
      goalWeightValue: '132.3 lb',
    });
    expect(createSettingsGoalViewModel(snapshot(), 'lb', t).goalAccessibilityLabel).toBe(
      'Goal weight, Current 143.3 lb, Goal 132.3 lb, Progress 50%, Remaining 11.0 lb, Edit',
    );
  });

  it.each(['59.0', '60.0'])('keeps reached-goal presentation at current weight %s', (weight) => {
    const t = translate.bind(null, 'en');
    expect(createTodayGoalViewModel(snapshot('60.0', weight), 'kg', t)).toMatchObject({
      goalProgressPercent: 100,
      goalStatusText: 'Goal reached',
    });
    expect(createSettingsGoalViewModel(snapshot('60.0', weight), 'kg', t)).toMatchObject({
      goalProgressPercent: 100,
      goalRemainingText: 'Goal reached',
    });
  });
});
