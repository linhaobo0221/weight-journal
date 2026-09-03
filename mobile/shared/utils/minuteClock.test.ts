import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MinuteClock } from './minuteClock';

describe('minute clock owns one timer and foreground subscription for all consumers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-03T14:59:59.950Z'));
  });
  afterEach(() => vi.useRealTimers());

  function createClock() {
    const foregroundListeners = new Set<() => void>();
    const clock = new MinuteClock((listener) => {
      foregroundListeners.add(listener);
      return () => foregroundListeners.delete(listener);
    });
    return { clock, foregroundListeners };
  }

  it('starts lazily, shares updates, and stops only after the last subscriber leaves', () => {
    const { clock, foregroundListeners } = createClock();
    expect(vi.getTimerCount()).toBe(0);
    expect(foregroundListeners.size).toBe(0);
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = clock.subscribe(first);
    const unsubscribeSecond = clock.subscribe(second);
    expect(vi.getTimerCount()).toBe(1);
    expect(foregroundListeners.size).toBe(1);
    vi.advanceTimersByTime(75);
    expect(clock.getSnapshot()).toBe(Date.parse('2026-09-03T15:00:00.025Z'));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    unsubscribeFirst();
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(2);
    unsubscribeSecond();
    expect(vi.getTimerCount()).toBe(0);
    expect(foregroundListeners.size).toBe(0);
  });

  it('corrects forward and backward device-time jumps on foreground without accumulating timers', () => {
    const { clock, foregroundListeners } = createClock();
    const unsubscribe = clock.subscribe(vi.fn());
    for (const instant of ['2026-09-06T01:23:45Z', '2026-09-02T01:01:01Z']) {
      vi.setSystemTime(new Date(instant));
      for (const listener of foregroundListeners) listener();
      expect(clock.getSnapshot()).toBe(Date.parse(instant));
      expect(vi.getTimerCount()).toBe(1);
    }
    unsubscribe();
  });

  it('refreshes stale time on remount and gives React a stable snapshot between ticks', () => {
    const { clock, foregroundListeners } = createClock();
    const unsubscribe = clock.subscribe(vi.fn());
    expect(clock.getSnapshot()).toBe(clock.getSnapshot());
    unsubscribe();
    vi.setSystemTime(new Date('2026-10-01T00:00:10Z'));
    const unsubscribeAgain = clock.subscribe(vi.fn());
    expect(clock.getSnapshot()).toBe(Date.parse('2026-10-01T00:00:10Z'));
    unsubscribeAgain();
    unsubscribeAgain();
    expect(vi.getTimerCount()).toBe(0);
    expect(foregroundListeners.size).toBe(0);
  });
});
