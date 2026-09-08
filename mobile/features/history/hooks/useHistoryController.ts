import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readWeightRange } from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import {
  isLocalDateKey,
  localDateKey,
  localMonthRange,
  offsetMonth,
} from '@/shared/utils/localDate';
import { buildHistoryMonth, type HistorySelection, selectHistoryDate } from '../model/historyMonth';
import { presentHistory } from '../model/historyPresentation';

type Display = {
  current: HistorySelection | null;
  previous: HistorySelection | null;
  transition: number;
  kind: 'month' | 'mode' | 'refresh';
  direction: -1 | 0 | 1;
};

/** 历史始终读取 SQLite；切换视图仅改变临时状态，不启用预览样例。 */
export function useHistoryController() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const router = useRouter();
  const focused = useIsFocused();

  const { appActive } = useMotionPreferences();

  const active = focused && appActive;

  const [today, setToday] = useState(() => localDateKey(new Date()));
  const [query, setQuery] = useState(() => ({ month: today.slice(0, 7) }));
  const [load, setLoad] = useState({ loading: true, error: false });

  const [display, setDisplay] = useState<Display>({
    current: null,
    previous: null,
    transition: 0,
    kind: 'refresh',
    direction: 0,
  });

  const request = useRef(0);
  const navigating = useRef(false);
  const reading = useRef(true);
  const lastToday = useRef(today);

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];
  const unit = settings?.weightUnit ?? 'kg';

  const presentation = useMemo(
    () =>
      display.current &&
      presentHistory({ selection: display.current, unit, language, copy, today }),
    [display.current, unit, language, copy, today],
  );

  const previous = useMemo(
    () =>
      display.previous &&
      presentHistory({ selection: display.previous, unit, language, copy, today }),
    [display.previous, unit, language, copy, today],
  );

  const enabled =
    active &&
    !load.loading &&
    !load.error &&
    !display.previous &&
    display.current?.data.month === query.month;

  const refresh = useCallback(async () => {
    if (!active) {
      return;
    }

    const wallDay = localDateKey(new Date());
    const currentDay = today < wallDay ? today : wallDay;

    if (query.month > currentDay.slice(0, 7)) {
      setQuery({ month: currentDay.slice(0, 7) });

      return;
    }

    const id = ++request.current;

    reading.current = true;
    setLoad((current) => ({ ...current, loading: true }));

    try {
      const range = localMonthRange(`${query.month}-01`);

      const rows = await readWeightRange(
        range.start,
        range.end > currentDay ? currentDay : range.end,
      );

      if (id !== request.current) {
        return;
      }

      const monthSnapshot = buildHistoryMonth(query.month, rows);

      setDisplay((current) => {
        const old = current.current;
        const changedMonth = old !== null && old.data.month !== monthSnapshot.month;
        let direction: Display['direction'] = 0;

        if (changedMonth) {
          direction = monthSnapshot.month > old.data.month ? 1 : -1;
        }

        return {
          current: {
            data: monthSnapshot,
            mode: old?.mode ?? 'list',

            date: selectHistoryDate(
              monthSnapshot,
              changedMonth ? null : (old?.date ?? null),
              currentDay,
            ),
          },

          previous: changedMonth ? old : null,
          transition: current.transition + 1,
          kind: changedMonth ? 'month' : 'refresh',
          direction,
        };
      });

      setLoad({ loading: false, error: false });
    } catch {
      if (id === request.current) {
        setLoad({ loading: false, error: true });
      }
    } finally {
      if (id === request.current) {
        reading.current = false;
      }
    }
  }, [active, query, today]);

  const moveMonth = useCallback(
    (direction: -1 | 1) => {
      const latestMonth = localDateKey(new Date()).slice(0, 7);
      const next = offsetMonth(query.month, direction);

      if (!active || !next || next > latestMonth) {
        return;
      }

      request.current += 1;
      reading.current = true;
      setLoad((current) => ({ ...current, loading: true }));

      setQuery((current) => {
        const month = offsetMonth(current.month, direction);

        return { month: month && month <= latestMonth ? month : current.month };
      });
    },
    [query, active],
  );

  const switchMode = useCallback(() => {
    if (!active) {
      return;
    }

    setDisplay((current) => {
      const old = current.current;

      if (!old) {
        return current;
      }

      return {
        current: { ...old, mode: old.mode === 'list' ? 'calendar' : 'list' },

        previous: old,
        transition: current.transition + 1,
        kind: 'mode',
        direction: 0,
      };
    });
  }, [active]);

  const selectDay = useCallback(
    (date: string) => {
      if (!enabled || reading.current) {
        return;
      }

      setDisplay((current) => {
        const old = current.current;

        if (
          !old?.data.weeks.some((week) => week.includes(date)) ||
          !date.startsWith(`${old.data.month}-`) ||
          date > localDateKey(new Date())
        ) {
          return current;
        }

        return { ...current, current: { ...old, date } };
      });
    },
    [enabled],
  );

  const openDay = useCallback(
    (date: string) => {
      if (
        !enabled ||
        reading.current ||
        navigating.current ||
        !isLocalDateKey(date) ||
        !date.startsWith(`${display.current?.data.month}-`) ||
        date > localDateKey(new Date())
      ) {
        return;
      }

      navigating.current = true;

      setDisplay((current) =>
        current.current ? { ...current, current: { ...current.current, date } } : current,
      );

      router.push({ pathname: appRoutes.historyDay, params: { date } });
    },
    [enabled, display, router],
  );

  const finishTransition = useCallback((id: number) => {
    setDisplay((current) =>
      current.transition === id && current.previous ? { ...current, previous: null } : current,
    );
  }, []);

  const acceptDeviceDate = useCallback((nextToday: string) => {
    const oldMonth = lastToday.current.slice(0, 7);

    lastToday.current = nextToday;
    setToday(nextToday);

    const newMonth = nextToday.slice(0, 7);

    setQuery((current) =>
      current.month > newMonth || (oldMonth !== newMonth && current.month === oldMonth)
        ? { month: newMonth }
        : current,
    );
  }, []);

  useEffect(() => {
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

  useLocalDateRefresh(active, acceptDeviceDate);

  useEffect(() => {
    void refresh();

    return () => {
      request.current += 1;
    };
  }, [refresh]);

  return {
    ready: settings !== null,
    active,
    language,
    copy,
    presentation,
    previous,
    display,
    enabled,
    queryMonth: query.month,
    loading: load.loading,
    error: load.error,
    canPrevious: active && offsetMonth(query.month, -1) !== null,
    canNext: active && query.month < today.slice(0, 7),
    moveMonth,
    switchMode,
    selectDay,
    openDay,
    finishTransition,
    retry: refresh,
  };
}
