import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createMockWeightRecords, type RecordPeriod, readCalendarMonth } from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import {
  localDateKey,
  localMonthRange,
  offsetMonth,
  previousLocalDate,
} from '@/shared/utils/localDate';
import { buildCalendarMonth, selectRecordedDate } from '../model/calendarMonth';
import { type CalendarSelection, presentCalendar } from '../model/calendarPresentation';

type DisplayState = {
  current: CalendarSelection | null;
  previous: CalendarSelection | null;
  transition: number;
  kind: 'month' | 'period';
  direction: -1 | 0 | 1;
};

/** Owns query cancellation and complete month snapshots; browsing never writes records. */
export function useCalendarController() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const router = useRouter();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();
  const active = focused && appActive;
  const [today, setToday] = useState(() => localDateKey(new Date()));
  const [query, setQuery] = useState(() => ({ month: today.slice(0, 7) }));
  const [load, setLoad] = useState({ loading: true, error: false });
  const [display, setDisplay] = useState<DisplayState>({
    current: null,
    previous: null,
    transition: 0,
    kind: 'month',
    direction: 0,
  });
  const requestId = useRef(0);
  const lastToday = useRef(today);
  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );
  const copy = translations[language];
  const unit = settings?.weightUnit ?? 'kg';
  const presentation = useMemo(
    () => display.current && presentCalendar(display.current, unit, language, copy),
    [display.current, unit, language, copy],
  );
  const previous = useMemo(
    () => display.previous && presentCalendar(display.previous, unit, language, copy),
    [display.previous, unit, language, copy],
  );

  const refresh = useCallback(async () => {
    if (!active) return;
    const id = ++requestId.current;
    setLoad((current) => ({ ...current, loading: true }));
    try {
      const range = localMonthRange(`${query.month}-01`);
      const rows =
        process.env.EXPO_PUBLIC_CALENDAR_MOCK === '1'
          ? createMockWeightRecords(
              { start: previousLocalDate(range.start), end: range.end },
              today,
            )
          : await readCalendarMonth(query.month);
      if (id !== requestId.current) return;
      const data = buildCalendarMonth(query.month, rows);
      setDisplay((current) => {
        const old = current.current;
        const period = old?.period ?? 'morning';
        const changedMonth = old !== null && old.data.month !== data.month;
        return {
          current: {
            data,
            period,
            date: selectRecordedDate(data, period, changedMonth ? today : (old?.date ?? today)),
          },
          previous: changedMonth ? old : null,
          transition: current.transition + 1,
          kind: 'month',
          direction: old ? (data.month > old.data.month ? 1 : -1) : 0,
        };
      });
      setLoad({ loading: false, error: false });
    } catch {
      if (id === requestId.current) setLoad({ loading: false, error: true });
    }
  }, [active, query, today]);

  const moveMonth = (direction: -1 | 1) => {
    if (!active) return;
    // Invalidate immediately so a pending result cannot win before the next effect cleanup.
    requestId.current += 1;
    setLoad((current) => ({ ...current, loading: true }));
    // A fresh intent also reloads when batched opposite presses return to the same month.
    setQuery((current) => ({ month: offsetMonth(current.month, direction) ?? current.month }));
  };
  const selectPeriod = (period: RecordPeriod) => {
    if (!active) return;
    setDisplay((current) => {
      const old = current.current;
      if (!old || old.period === period) return current;
      return {
        current: { ...old, period, date: selectRecordedDate(old.data, period, old.date) },
        previous: old,
        transition: current.transition + 1,
        kind: 'period',
        direction: 0,
      };
    });
  };
  const selectDay = (date: string) => {
    if (!active || load.loading || load.error) return;
    setDisplay((current) => {
      const selection = current.current;
      if (
        !selection ||
        current.previous ||
        !selection.data.periods[selection.period].entries.some((entry) => entry.date === date)
      )
        return current;
      return { ...current, current: { ...selection, date } };
    });
  };
  const finishTransition = useCallback((transition: number) => {
    setDisplay((current) =>
      current.transition === transition && current.previous
        ? { ...current, previous: null }
        : current,
    );
  }, []);
  const recordToday = () => {
    if (active) router.navigate(appRoutes.today);
  };

  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    const checkDay = () => {
      const now = new Date();
      const nextToday = localDateKey(now);
      const oldMonth = lastToday.current.slice(0, 7);
      const newMonth = nextToday.slice(0, 7);
      lastToday.current = nextToday;
      setToday(nextToday);
      if (oldMonth !== newMonth) {
        setQuery((current) => (current.month === oldMonth ? { month: newMonth } : current));
      }
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(checkDay, Math.max(1, midnight.getTime() - now.getTime()));
    };
    checkDay();
    return () => clearTimeout(timer);
  }, [active]);
  useEffect(() => {
    void refresh();
    return () => {
      requestId.current += 1;
    };
  }, [refresh]);

  return {
    ready: settings !== null,
    active,
    copy,
    language,
    presentation,
    previous,
    display,
    loading: load.loading,
    error: load.error,
    canPrevious: active && offsetMonth(query.month, -1) !== null,
    canNext: active && offsetMonth(query.month, 1) !== null,
    monthLabel: presentation?.monthLabel ?? query.month.replace('-', '/'),
    moveMonth,
    selectPeriod,
    selectDay,
    recordToday,
    finishTransition,
    retry: refresh,
  };
}
