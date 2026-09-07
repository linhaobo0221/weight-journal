import { useLocales } from 'expo-localization';
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readWeightRange } from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';
import { createMockTrendRecords, trendsMockEnabled } from '../data/mockTrendRecords';
import { presentTrend, type TrendPresentation } from '../model/trendPresentation';
import { type TrendPeriod, trendRanges } from '../model/trendRange';
import { buildTrendSnapshot, type TrendSnapshot } from '../model/trendSnapshot';

type LoadState = { data: TrendSnapshot | null; loading: boolean; error: boolean };
type Selection = {
  period: TrendPeriod;
  date: string;
  previous: TrendPresentation | null;
  transition: number;
};

/** One source supplies both views; the temporary mock never touches saved weight records. */
export function useTrendsController() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();
  const active = focused && appActive;
  const [today, setToday] = useState(() => localDateKey(new Date()));
  const [load, setLoad] = useState<LoadState>({ data: null, loading: true, error: false });
  const [selection, setSelection] = useState<Selection>({
    period: 'week',
    date: today,
    previous: null,
    transition: 0,
  });
  const requestId = useRef(0);
  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );
  const copy = translations[language];
  const data = load.data?.[selection.period];
  const date = data?.days.some((day) => day.date === selection.date)
    ? selection.date
    : (load.data?.today ?? today);
  const presentation = useMemo(
    () => (data && settings ? presentTrend(data, date, settings, language, copy) : null),
    [data, date, settings, language, copy],
  );

  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    const checkDay = () => {
      const now = new Date();
      setToday(localDateKey(now));
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(checkDay, Math.max(1, next.getTime() - now.getTime()));
    };
    checkDay();
    return () => clearTimeout(timer);
  }, [active]);

  const refresh = useCallback(async () => {
    if (!active) return;
    const id = ++requestId.current;
    setLoad((current) => ({ ...current, loading: true }));
    try {
      const query = trendRanges(today).query;
      // const records = trendsMockEnabled
      //   ? createMockTrendRecords(today)
      //   : await readWeightRange(query.start, query.end);

      const records = await readWeightRange(query.start, query.end);
      if (id !== requestId.current) return;
      const snapshot = buildTrendSnapshot(records, today);
      setLoad({ data: snapshot, loading: false, error: false });
      setSelection((current) => ({ ...current, previous: null }));
    } catch {
      if (id === requestId.current)
        setLoad((current) => ({ ...current, loading: false, error: true }));
    }
  }, [active, today]);
  useEffect(() => {
    void refresh();
    return () => {
      requestId.current += 1;
    };
  }, [refresh]);

  const selectPeriod = (period: TrendPeriod) => {
    if (!active || !presentation || !load.data || period === selection.period) return;
    const next = load.data[period];
    setSelection({
      period,
      date: next.days.some((day) => day.date === date) ? date : load.data.today,
      previous: presentation,
      transition: selection.transition + 1,
    });
  };
  const selectDay = (index: number) => {
    const day = data?.days[index];
    if (active && !selection.previous && day)
      setSelection((current) =>
        current.period === data.period ? { ...current, date: day.date } : current,
      );
  };
  const finishTransition = useCallback((transition: number) => {
    setSelection((current) =>
      current.transition === transition ? { ...current, previous: null } : current,
    );
  }, []);

  return {
    ready: settings !== null,
    language,
    copy,
    active,
    loading: load.loading,
    error: load.error,
    presentation,
    selection,
    selectDay,
    selectPeriod,
    finishTransition,
    retry: refresh,
  };
}
