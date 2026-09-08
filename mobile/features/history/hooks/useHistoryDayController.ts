import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type DayRecords,
  type DeleteWeightDayCommand,
  deleteWeightDay,
  type RecordPeriod,
  readDayRecords,
} from '@/features/records';
import { useAppSettings } from '@/features/settings';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';
import { presentHistoryDay } from '../model/historyDayPresentation';

type DeleteState = 'idle' | 'deleting' | 'error' | 'conflict' | 'deleted';

/** Freeze the previewed versions at confirmation; never delete a newer day snapshot. */
export function useHistoryDayController(date: string) {
  const router = useRouter();
  const focused = useIsFocused();
  const { appActive } = useMotionPreferences();
  const { settings } = useAppSettings();

  const locales = useLocales();

  const active = focused && appActive;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const [snapshot, setSnapshot] = useState<{
    data: DayRecords | null;
    loading: boolean;
    error: boolean;
  }>({
    data: null,
    loading: true,
    error: false,
  });

  const [deletion, setDeletion] = useState<DeleteState>('idle');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogGone, setDialogGone] = useState(true);

  const command = useRef<DeleteWeightDayCommand | null>(null);
  const locked = useRef(false);
  const navigating = useRef(false);
  const mounted = useRef(true);

  const request = useRef(0);
  const dialogHeld = useRef(false);
  const deleted = useRef(false);

  const presentation =
    snapshot.data && settings ? presentHistoryDay(snapshot.data, settings, language, copy) : null;

  const busy = deletion === 'deleting' || deletion === 'deleted';

  const enabled =
    active &&
    date <= localDateKey(new Date()) &&
    !snapshot.loading &&
    !snapshot.error &&
    !busy &&
    !dialogHeld.current;

  usePreventRemove(deletion === 'deleting', () => {
    /* Keep the transaction owner mounted. */
  });

  const refresh = useCallback(async () => {
    if (!active || dialogHeld.current || deleted.current) return;

    const id = ++request.current;

    setSnapshot((current) => ({ ...current, loading: true }));

    try {
      const data = await readDayRecords(date);

      if (id === request.current) setSnapshot({ data, loading: false, error: false });
    } catch {
      if (id === request.current)
        setSnapshot((current) => ({ ...current, loading: false, error: true }));
    }
  }, [date, active]);

  const back = useCallback(() => {
    if (locked.current || navigating.current || dialogHeld.current) return;

    navigating.current = true;

    if (router.canGoBack()) router.back();
    else router.replace(appRoutes.history);
  }, [router]);

  const edit = useCallback(
    (period: RecordPeriod) => {
      if (!enabled || navigating.current || !snapshot.data || date > localDateKey(new Date()))
        return;

      navigating.current = true;
      router.push({ pathname: appRoutes.weightEntry, params: { period, date } });
    },
    [enabled, snapshot, date, router],
  );

  const openDelete = useCallback(() => {
    const records = snapshot.data;

    if (!enabled || navigating.current || !records || (!records.morning && !records.evening))
      return;

    command.current = {
      date,

      expected: [records.morning, records.evening].flatMap((record) =>
        record
          ? [{ period: record.period, revision: record.revision, mutationId: record.mutationId }]
          : [],
      ),
    };

    dialogHeld.current = true;
    request.current += 1;
    setDeletion('idle');
    setDialogGone(false);
    setDialogOpen(true);
  }, [snapshot, enabled, date]);

  const closeDelete = useCallback(() => {
    if (locked.current || deleted.current) return;

    setDialogOpen(false);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (
      locked.current ||
      !active ||
      !dialogOpen ||
      !command.current ||
      deletion === 'conflict' ||
      deleted.current
    )
      return;

    locked.current = true;
    setDeletion('deleting');

    try {
      const result = await deleteWeightDay(command.current);

      if (!mounted.current) return;

      if (result.kind === 'conflict') setDeletion('conflict');
      else {
        deleted.current = true;
        setDeletion('deleted');
        setDialogOpen(false);
      }
    } catch {
      if (mounted.current) setDeletion('error');
    } finally {
      locked.current = false;
    }
  }, [active, dialogOpen, deletion]);

  const onDialogClosed = useCallback(() => {
    if (!mounted.current) return;

    dialogHeld.current = false;
    command.current = null;
    setDialogGone(true);

    if (!deleted.current) {
      setDeletion('idle');
      void refresh();
    }
  }, [refresh]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      request.current += 1;
    };
  }, []);

  useEffect(() => {
    if (focused) navigating.current = false;
  }, [focused]);

  useEffect(() => {
    void refresh();

    return () => {
      request.current += 1;
    };
  }, [refresh]);

  useEffect(() => {
    if (deletion === 'deleted' && dialogGone && active) back();
  }, [deletion, dialogGone, active, back]);

  return {
    ready: settings !== null,
    active,
    language,
    copy,
    presentation,
    loading: snapshot.loading,
    error: snapshot.error,
    enabled,
    busy,
    deletion,
    dialogOpen,
    dialogGone,
    onDialogClosed,

    deleteError:
      deletion === 'error'
        ? copy.history.deleteError
        : deletion === 'conflict'
          ? copy.history.deleteConflict
          : null,

    canDelete: active && !busy && deletion !== 'conflict',
    back,
    edit,
    openDelete,
    closeDelete,
    confirmDelete,
    retry: refresh,
  };
}
