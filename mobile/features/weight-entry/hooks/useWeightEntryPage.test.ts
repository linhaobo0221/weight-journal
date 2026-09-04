import { createRequire } from 'node:module';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';

import { useWeightEntryPage } from './useWeightEntryPage';

// The existing react-dom dependency has no server typings; keep this test-only boundary local.
const { renderToStaticMarkup } = createRequire(import.meta.url)('react-dom/server') as {
  renderToStaticMarkup: (node: ReactNode) => string;
};

vi.mock('@/shared/hooks/useAsyncOperation', () => ({ useAsyncOperation: vi.fn() }));
vi.mock('@/shared/hooks/useBackNavigation', () => ({ useBackNavigation: vi.fn() }));
vi.mock('@/shared/hooks/useCurrentDeviceTime', () => ({ useCurrentDeviceTime: vi.fn() }));
vi.mock('@/shared/utils/formatDeviceTime', () => ({ formatDeviceTime: vi.fn(() => '23:00') }));

const currentDate = new Date('2026-09-04T23:00:00.000Z');
const savedAt = new Date('2026-09-04T23:00:45.000Z');
const navigateBack = vi.fn();

function readWeightEntryPage(onSave: (payload: { recordedAt: Date; weight: string }) => void) {
  let result: ReturnType<typeof useWeightEntryPage> | undefined;

  function Probe() {
    result = useWeightEntryPage('en', 'kg', { initialWeight: '61.8', onSave });
    return null;
  }

  renderToStaticMarkup(createElement(Probe));

  if (!result) {
    throw new Error('Weight entry probe did not render');
  }

  return result;
}

describe('weight entry save time', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(savedAt);
    vi.mocked(useCurrentDeviceTime).mockReturnValue({ currentDate, timeZone: 'UTC' });
    vi.mocked(useBackNavigation).mockReturnValue(navigateBack);
    vi.mocked(useAsyncOperation).mockReturnValue({
      hasError: false,
      isBusy: () => false,
      isRunning: false,
      operation: null,
      run: async (_phase, operation, callbacks) => {
        const result = await operation();
        callbacks?.onSuccess?.(result);
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the current time and saves the exact edit time for an existing value', async () => {
    const onSave = vi.fn();
    const result = readWeightEntryPage(onSave);

    expect(result.timeLabel).toBe('23:00');
    expect(formatDeviceTime).toHaveBeenCalledWith(currentDate, 'en', 'UTC');

    await result.handleSavePress();

    expect(onSave).toHaveBeenCalledWith({ recordedAt: savedAt, weight: '61.8' });
    expect(navigateBack).toHaveBeenCalledOnce();
  });
});
