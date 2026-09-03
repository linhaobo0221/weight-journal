import { describe, expect, it } from 'vitest';

import { createTestDay } from '@/test/fixtures/appData';

import { analyzeTrendRecords } from './analyzeTrendRecords';
import { createTrendDateContext } from './createTrendDateContext';

describe('trend statistics and insight rules', () => {
  it('uses the full natural week denominator and ignores future and previous-period weights', () => {
    const week = createTrendDateContext('2026-08-31').periods.week;
    const analysis = analyzeTrendRecords(
      [
        createTestDay('2026-08-30', '99', '100'),
        createTestDay('2026-08-31', '60', '80'),
        createTestDay('2026-09-01', '200', '210'),
      ],
      week,
    );
    expect(analysis).toMatchObject({
      averageMorningKilograms: 60,
      completionRate: 14,
      expectedRecordCount: 14,
      fluctuationKilograms: null,
      insightKind: 'insufficient',
      recordCount: 2,
    });
    expect(analysis.series).toHaveLength(7);
    expect(analysis.series[2]).toEqual({
      dateKey: '2026-09-02',
      eveningKilograms: null,
      morningKilograms: null,
    });
  });

  it('averages only recorded mornings, preserves calendar gaps, and counts both periods', () => {
    const week = createTrendDateContext('2026-09-06').periods.week;
    const analysis = analyzeTrendRecords(
      [
        createTestDay('2026-08-31', '60', '90'),
        createTestDay('2026-09-02', '62'),
        createTestDay('2026-09-04', null, '80'),
      ],
      week,
    );
    expect(analysis).toMatchObject({
      averageMorningKilograms: 61,
      completionRate: 29,
      fluctuationKilograms: 2,
      recordCount: 4,
    });
    expect(analysis.series[1]).toEqual({
      dateKey: '2026-09-01',
      eveningKilograms: null,
      morningKilograms: null,
    });
  });

  it.each([
    [60, 60, 'stable'],
    [60.1, 60, 'stable'],
    [60.5, 60, 'gradual-increase'],
    [59.5, 60, 'gradual-decrease'],
    [61, 60, 'notable-increase'],
    [59, 60, 'notable-decrease'],
  ] as const)('classifies current %s versus previous %s as %s', (current, previous, kind) => {
    const week = createTrendDateContext('2026-09-06').periods.week;
    const records = [
      ...week.elapsedDateKeys.map((key) => createTestDay(key, String(current))),
      ...week.previousDateKeys.map((key) => createTestDay(key, String(previous))),
    ];
    expect(analyzeTrendRecords(records, week).insightKind).toBe(kind);
  });

  it('requires at least three mornings and half the comparable dates in both periods', () => {
    const week = createTrendDateContext('2026-09-06').periods.week;
    const records = [
      ...week.elapsedDateKeys.slice(0, 3).map((key) => createTestDay(key, '60')),
      ...week.previousDateKeys.map((key) => createTestDay(key, '61')),
    ];
    expect(analyzeTrendRecords(records, week).insightKind).toBe('insufficient');
    records.push(createTestDay(week.elapsedDateKeys[3], '60'));
    expect(analyzeTrendRecords(records, week).insightKind).toBe('notable-decrease');
    const earlyWeek = createTrendDateContext('2026-09-01').periods.week;
    expect(analyzeTrendRecords(records, earlyWeek).insightKind).toBe('insufficient');
  });

  it('reports fluctuation when the current slope contradicts the average comparison', () => {
    const week = createTrendDateContext('2026-09-06').periods.week;
    const records = [
      ...week.elapsedDateKeys.map((key, index) => createTestDay(key, String(58 + index * 0.2))),
      ...week.previousDateKeys.map((key) => createTestDay(key, '61')),
    ];
    const analysis = analyzeTrendRecords(records, week);
    expect(analysis.comparisonDeltaKilograms).toBeLessThan(-1);
    expect(analysis.insightKind).toBe('fluctuating');
  });

  it('keeps leap-February completion out of 58 and represents an empty month explicitly', () => {
    const month = createTrendDateContext('2024-02-01').periods.month;
    expect(analyzeTrendRecords([createTestDay('2024-02-01', '60', '61')], month)).toMatchObject({
      completionRate: 3,
      expectedRecordCount: 58,
      recordCount: 2,
    });
    expect(analyzeTrendRecords([], month)).toMatchObject({
      averageMorningKilograms: null,
      comparisonDeltaKilograms: null,
      completionRate: 0,
      fluctuationKilograms: null,
      insightKind: 'insufficient',
    });
  });
});
