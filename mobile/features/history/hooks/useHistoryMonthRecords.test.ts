import { createRequire } from 'node:module';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { HistoryDayRecord } from '@/features/history/types';
import type { CalendarMonth } from '@/features/history/utils/historyDates';
import {
  type AppDateRangeRecordsSnapshot,
  useAppDateRangeRecordsQuery,
} from '@/shared/hooks/app-data/useAppDateRangeRecordsQuery';
import type { RepositoryQueryResult } from '@/shared/hooks/app-data/useRepositoryQuery';

import { useHistoryMonthRecords } from './useHistoryMonthRecords';

// The existing react-dom dependency has no server typings; keep this test-only boundary local.
const { renderToStaticMarkup } = createRequire(import.meta.url)('react-dom/server') as {
  renderToStaticMarkup: (node: ReactNode) => string;
};

vi.mock('@/shared/hooks/app-data/useAppDateRangeRecordsQuery', () => ({
  useAppDateRangeRecordsQuery: vi.fn(),
}));

const august = { month: 8, year: 2026 };
const september = { month: 9, year: 2026 };
const records: readonly HistoryDayRecord[] = [
  {
    dateKey: '2026-09-03',
    eveningRecord: null,
    morningRecord: {
      heightCmSnapshot: null,
      recordedAt: new Date('2026-09-03T00:00:00Z'),
      weight: '62.0',
    },
  },
];
const septemberSnapshot: AppDateRangeRecordsSnapshot = {
  endDateKey: '2026-09-30',
  records,
  startDateKey: '2026-09-01',
};
const reload = vi.fn();

function queryResult(
  data: AppDateRangeRecordsSnapshot | null,
  options: Partial<RepositoryQueryResult<AppDateRangeRecordsSnapshot>> = {},
): RepositoryQueryResult<AppDateRangeRecordsSnapshot> {
  return { data, error: null, isLoading: false, reload, ...options };
}

// Use React's server renderer to exercise the real Hook's snapshot projection without
// a native/DOM host. Async request fencing belongs to the shared Repository query.
function readMonth(month: CalendarMonth) {
  let result: ReturnType<typeof useHistoryMonthRecords> | undefined;
  function Probe() {
    result = useHistoryMonthRecords(month);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  if (!result) {
    throw new Error('History month probe did not render');
  }
  return result;
}

describe('history month snapshots', () => {
  beforeEach(() => {
    vi.mocked(useAppDateRangeRecordsQuery).mockReturnValue(queryResult(septemberSnapshot));
  });

  it('only shows initial loading before the first complete snapshot', () => {
    vi.mocked(useAppDateRangeRecordsQuery).mockReturnValue(queryResult(null, { isLoading: true }));
    const result = readMonth(september);
    expect(result.hasLoadedSnapshot).toBe(false);
    expect(result.records).toEqual([]);
  });

  it('keeps the loaded month and rows visible while another month loads', () => {
    vi.mocked(useAppDateRangeRecordsQuery).mockReturnValue(
      queryResult(septemberSnapshot, { isLoading: true }),
    );
    const result = readMonth(august);
    expect(result.hasLoadedSnapshot).toBe(true);
    expect(result.visibleMonth).toEqual(september);
    expect(result.records).toBe(records);
    expect(useAppDateRangeRecordsQuery).toHaveBeenLastCalledWith('2026-08-01', '2026-08-31');
  });

  it('retains the snapshot immediately after the query key changes, before loading starts', () => {
    const result = readMonth(august);
    expect(result.hasLoadedSnapshot).toBe(true);
    expect(result.visibleMonth).toEqual(september);
    expect(result.records).toBe(records);
  });

  it('replaces the month and records together even when the next month is empty', () => {
    const emptyAugust: AppDateRangeRecordsSnapshot = {
      endDateKey: '2026-08-31',
      records: [],
      startDateKey: '2026-08-01',
    };
    vi.mocked(useAppDateRangeRecordsQuery).mockReturnValue(queryResult(emptyAugust));
    const result = readMonth(august);
    expect(result.hasLoadedSnapshot).toBe(true);
    expect(result.visibleMonth).toEqual(august);
    expect(result.records).toBe(emptyAugust.records);
  });

  it('does not relabel retained records during repeated month requests', () => {
    for (const requested of [august, { month: 7, year: 2026 }, { month: 12, year: 2025 }]) {
      const result = readMonth(requested);
      expect(result.hasLoadedSnapshot).toBe(true);
      expect(result.visibleMonth).toEqual(september);
      expect(result.records).toBe(records);
    }
  });

  it('keeps a loaded snapshot during same-month refresh and exposes errors and retry', () => {
    const error = new Error('Read failed');
    vi.mocked(useAppDateRangeRecordsQuery).mockReturnValue(
      queryResult(septemberSnapshot, { error }),
    );
    const result = readMonth(september);
    expect(result.hasLoadedSnapshot).toBe(true);
    expect(result.visibleMonth).toEqual(september);
    expect(result.records).toBe(records);
    expect(result.error).toBe(error);
    result.reload();
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each([
    [{ month: 2, year: 2024 }, '2024-02-01', '2024-02-29'],
    [{ month: 2, year: 2025 }, '2025-02-01', '2025-02-28'],
    [{ month: 12, year: 2025 }, '2025-12-01', '2025-12-31'],
  ])('queries the full requested month %j', (month, startDateKey, endDateKey) => {
    readMonth(month);
    expect(useAppDateRangeRecordsQuery).toHaveBeenLastCalledWith(startDateKey, endDateKey);
  });
});
