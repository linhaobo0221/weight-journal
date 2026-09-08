import { useLocales } from 'expo-localization';
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createMockCalendarMonth,
  findMockWeightScenario,
  type RecordPeriod,
  readCalendarMonth,
} from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey, offsetMonth } from '@/shared/utils/localDate';
import { buildCalendarMonth, selectRecordedDate } from '../model/calendarMonth';
import { type CalendarSelection, presentCalendar } from '../model/calendarPresentation';

type DisplayState = {
  current: CalendarSelection | null;
  previous: CalendarSelection | null;
  transition: number;
  kind: 'month' | 'period';
  direction: -1 | 0 | 1;
};

/** 持有查询取消与完整月份快照；浏览动作只读，不写入记录。 */
export function useCalendarController() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const focused = useIsFocused();

  const { appActive } = useMotionPreferences();

  const active = focused && appActive;

  const [deviceToday, setDeviceToday] = useState(() => localDateKey(new Date()));

  const mockEnabled = process.env.EXPO_PUBLIC_CALENDAR_MOCK === '1';

  const mockScenario = mockEnabled
    ? findMockWeightScenario(process.env.EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO)
    : null;

  const today = mockScenario?.today ?? deviceToday;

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
    () => display.current && presentCalendar({ selection: display.current, unit, language, copy }),
    [display.current, unit, language, copy],
  );

  const previous = useMemo(
    () =>
      display.previous && presentCalendar({ selection: display.previous, unit, language, copy }),
    [display.previous, unit, language, copy],
  );

  const refresh = useCallback(async () => {
    if (!active) {
      return;
    }

    const id = ++requestId.current;

    setLoad((current) => ({ ...current, loading: true }));

    try {
      if (mockEnabled && !mockScenario) {
        throw new Error('INVALID_MOCK_WEIGHT_SCENARIO');
      }

      const latestMonth = (mockScenario?.today ?? localDateKey(new Date())).slice(0, 7);
      const month = query.month > latestMonth ? latestMonth : query.month;

      const rows = mockScenario
        ? createMockCalendarMonth(month, mockScenario)
        : await readCalendarMonth(month);

      if (id !== requestId.current) {
        return;
      }

      const monthSnapshot = buildCalendarMonth(month, rows);

      setDisplay((current) => {
        const old = current.current;
        const period = old?.period ?? 'morning';
        const changedMonth = old !== null && old.data.month !== monthSnapshot.month;
        let direction: DisplayState['direction'] = 0;

        if (old) {
          direction = monthSnapshot.month > old.data.month ? 1 : -1;
        }

        return {
          current: {
            data: monthSnapshot,
            period,

            date: selectRecordedDate(
              monthSnapshot,
              period,
              changedMonth ? today : (old?.date ?? today),
            ),
          },

          previous: changedMonth ? old : null,
          transition: current.transition + 1,
          kind: 'month',
          direction,
        };
      });

      setLoad({ loading: false, error: false });
    } catch {
      if (id === requestId.current) {
        setLoad({ loading: false, error: true });
      }
    }
  }, [active, query, today, mockEnabled, mockScenario]);

  const moveMonth = useCallback(
    (direction: -1 | 1) => {
      const latestMonth = (mockScenario?.today ?? localDateKey(new Date())).slice(0, 7);
      const nextMonth = offsetMonth(query.month, direction);

      if (!active || !nextMonth || nextMonth > latestMonth) {
        return;
      }

      // 立即使旧请求失效，避免下一次 Effect 清理前收到的旧结果覆盖新意图。
      requestId.current += 1;
      setLoad((current) => ({ ...current, loading: true }));

      // 同一轮渲染内的连续点击必须按最新月份再校验，不能越过当前月。
      // 保留新查询对象，确保已经失效的请求会被刷新，不停留在 loading。
      setQuery((current) => {
        const month = offsetMonth(current.month, direction);

        return { month: month && month <= latestMonth ? month : current.month };
      });
    },
    [active, mockScenario, query],
  );

  const selectPeriod = useCallback(
    (period: RecordPeriod) => {
      if (!active) {
        return;
      }

      setDisplay((current) => {
        const old = current.current;

        if (!old || old.period === period) {
          return current;
        }

        return {
          current: { ...old, period, date: selectRecordedDate(old.data, period, old.date) },

          previous: old,
          transition: current.transition + 1,
          kind: 'period',
          direction: 0,
        };
      });
    },
    [active],
  );

  const selectDay = useCallback(
    (date: string) => {
      if (!active || load.loading || load.error) {
        return;
      }

      setDisplay((current) => {
        const selection = current.current;

        if (
          !selection ||
          current.previous ||
          !selection.data.periods[selection.period].entries.some((entry) => entry.date === date)
        ) {
          return current;
        }

        return { ...current, current: { ...selection, date } };
      });
    },
    [active, load],
  );

  const finishTransition = useCallback((transition: number) => {
    setDisplay((current) =>
      current.transition === transition && current.previous
        ? { ...current, previous: null }
        : current,
    );
  }, []);

  const acceptDeviceDate = useCallback(
    (nextDeviceToday: string) => {
      const nextToday = mockScenario?.today ?? nextDeviceToday;
      const oldMonth = lastToday.current.slice(0, 7);
      const newMonth = nextToday.slice(0, 7);

      lastToday.current = nextToday;
      setDeviceToday(nextDeviceToday);

      setQuery((current) =>
        current.month > newMonth || (oldMonth !== newMonth && current.month === oldMonth)
          ? { month: newMonth }
          : current,
      );
    },
    [mockScenario],
  );

  useLocalDateRefresh(active, acceptDeviceDate);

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
    canNext: active && query.month < today.slice(0, 7),
    monthLabel: presentation?.monthLabel ?? query.month.replace('-', '/'),
    moveMonth,
    selectPeriod,
    selectDay,
    finishTransition,
    retry: refresh,
  };
}
