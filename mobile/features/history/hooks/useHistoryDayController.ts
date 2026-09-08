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

/** 确认时冻结预览的记录版本，避免删除随后被更新的单日快照。 */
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
    snapshot.data && settings
      ? presentHistoryDay({ records: snapshot.data, settings, language, copy })
      : null;

  const busy = deletion === 'deleting' || deletion === 'deleted';

  const enabled =
    active &&
    date <= localDateKey(new Date()) &&
    !snapshot.loading &&
    !snapshot.error &&
    !busy &&
    !dialogHeld.current;

  usePreventRemove(deletion === 'deleting', () => {
    /* 事务进行时保持持有该事务的页面挂载。 */
  });

  const refresh = useCallback(async () => {
    if (!active || dialogHeld.current || deleted.current) {
      return;
    }

    const id = ++request.current;

    setSnapshot((current) => ({ ...current, loading: true }));

    try {
      const dayRecords = await readDayRecords(date);

      if (id === request.current) {
        setSnapshot({ data: dayRecords, loading: false, error: false });
      }
    } catch {
      if (id === request.current) {
        setSnapshot((current) => ({ ...current, loading: false, error: true }));
      }
    }
  }, [date, active]);

  const back = useCallback(() => {
    if (locked.current || navigating.current || dialogHeld.current) {
      return;
    }

    navigating.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.history);
    }
  }, [router]);

  const edit = useCallback(
    (period: RecordPeriod) => {
      if (!enabled || navigating.current || !snapshot.data || date > localDateKey(new Date())) {
        return;
      }

      navigating.current = true;
      router.push({ pathname: appRoutes.weightEntry, params: { period, date } });
    },
    [enabled, snapshot, date, router],
  );

  const openDelete = useCallback(() => {
    const records = snapshot.data;

    if (!enabled || navigating.current || !records || (!records.morning && !records.evening)) {
      return;
    }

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
    if (locked.current || deleted.current) {
      return;
    }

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
    ) {
      return;
    }

    locked.current = true;
    setDeletion('deleting');

    try {
      const deleteResult = await deleteWeightDay(command.current);

      if (!mounted.current) {
        return;
      }

      if (deleteResult.kind === 'conflict') {
        setDeletion('conflict');
      } else {
        deleted.current = true;
        setDeletion('deleted');
        setDialogOpen(false);
      }
    } catch {
      if (mounted.current) {
        setDeletion('error');
      }
    } finally {
      locked.current = false;
    }
  }, [active, dialogOpen, deletion]);

  const onDialogClosed = useCallback(() => {
    if (!mounted.current) {
      return;
    }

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
    if (focused) {
      navigating.current = false;
    }
  }, [focused]);

  useEffect(() => {
    void refresh();

    return () => {
      request.current += 1;
    };
  }, [refresh]);

  useEffect(() => {
    if (deletion === 'deleted' && dialogGone && active) {
      back();
    }
  }, [deletion, dialogGone, active, back]);

  let deleteError: string | null = null;

  if (deletion === 'error') {
    deleteError = copy.history.deleteError;
  } else if (deletion === 'conflict') {
    deleteError = copy.history.deleteConflict;
  }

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

    deleteError,

    canDelete: active && !busy && deletion !== 'conflict',
    back,
    edit,
    openDelete,
    closeDelete,
    confirmDelete,
    retry: refresh,
  };
}
