import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type DayRecords, type RecordPeriod, readDayRecords } from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { presentToday } from '@/features/today/model/todayPresentation';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { formatLocalDate, localDateKey } from '@/shared/utils/localDate';

type Snapshot = { data: DayRecords | null; loading: boolean; error: boolean };

/** 焦点和日期刷新发布完整 SQLite 快照，读取失败不能伪造为空日期。 */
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

  const presentation =
    records && settings ? presentToday({ records, settings, language, copy }) : null;

  const record = useCallback(
    (period: RecordPeriod) => {
      if (!presentation || !canRecord || navigating.current) {
        return;
      }

      navigating.current = true;
      router.push({ pathname: appRoutes.weightEntry, params: { period } });
    },
    [presentation, canRecord, router],
  );

  const refresh = useCallback(async () => {
    if (!active) {
      return;
    }

    const request = ++readRequest.current;

    setSnapshot((current) => ({ ...current, loading: true }));

    try {
      const dayRecords = await readDayRecords(dateKey);

      if (request === readRequest.current) {
        setSnapshot({ data: dayRecords, loading: false, error: false });
      }
    } catch {
      if (request === readRequest.current) {
        setSnapshot((current) => ({ ...current, loading: false, error: true }));
      }
    }
  }, [dateKey, active]);

  useLocalDateRefresh(appActive, setDateKey);

  useEffect(() => {
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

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
    presentation,
    date: formatLocalDate(records?.date ?? dateKey, language),
    canRecord,
    loading: snapshot.loading,
    error: snapshot.error,
    record,
    retry: refresh,
  };
}
