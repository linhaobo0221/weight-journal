import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type DayRecords, type RecordPeriod, readDayRecords } from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { presentToday } from '@/features/today/model/todayPresentation';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { formatLocalDate, localDateKey } from '@/shared/utils/localDate';

type Snapshot = { data: DayRecords | null; loading: boolean; error: boolean };

/** Focus/date reads publish a complete SQLite snapshot; failures never fabricate an empty day. */
export function useTodayViewModel() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const focused = useIsFocused();
  const router = useRouter();
  const { appActive } = useMotionPreferences();
  const [dateKey, setDateKey] = useState(() => localDateKey(new Date()));
  const [snapshot, setSnapshot] = useState<Snapshot>({ data: null, loading: true, error: false });
  const readRequest = useRef(0);
  const navigating = useRef(false);
  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );
  const copy = translations[language];
  const active = focused && appActive;
  const records = snapshot.data;
  const canRecord = records?.date === dateKey && !snapshot.loading && !snapshot.error && active;
  const presentation = records && settings ? presentToday(records, settings, language, copy) : null;

  const record = (period: RecordPeriod) => {
    if (!presentation || !canRecord || navigating.current) return;
    navigating.current = true;
    router.push({ pathname: appRoutes.weightEntry, params: { period } });
  };

  useEffect(() => {
    if (!appActive) return;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      const now = new Date();
      setDateKey(localDateKey(now));
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refresh, Math.max(1, next.getTime() - now.getTime()));
    };
    refresh();
    return () => clearTimeout(timer);
  }, [appActive]);
  useEffect(() => {
    if (focused) navigating.current = false;
  }, [focused]);
  const refresh = useCallback(async () => {
    if (!active) return;
    const request = ++readRequest.current;
    setSnapshot((current) => ({ ...current, loading: true }));
    try {
      const data = await readDayRecords(dateKey);
      if (request === readRequest.current) setSnapshot({ data, loading: false, error: false });
    } catch {
      if (request === readRequest.current)
        setSnapshot((current) => ({ ...current, loading: false, error: true }));
    }
  }, [dateKey, active]);
  useEffect(() => {
    void refresh();
    return () => {
      readRequest.current += 1;
    };
  }, [refresh]);

  return {
    ready: settings !== null,
    language,
    copy,
    active,
    records,
    presentation,
    date: formatLocalDate(records?.date ?? dateKey, language),
    canRecord,
    loading: snapshot.loading,
    error: snapshot.error,
    record,
    retry: refresh,
  };
}
