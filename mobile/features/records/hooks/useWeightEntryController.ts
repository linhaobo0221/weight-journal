import { randomUUID } from 'expo-crypto';
import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type EntryRecords,
  readEntryRecords,
  saveWeightRecord,
} from '@/features/records/api/weightRecords';
import {
  appendWeightKey,
  inputWeightRange,
  parseWeightInput,
} from '@/features/records/model/weightInput';
import type { RecordPeriod, SaveWeightCommand } from '@/features/records/model/weightRecord';
import { useAppSettings } from '@/features/settings';
import type { NumericKeyValue } from '@/shared/constants/numericKeypad';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { formatLocalDate, localDateKey } from '@/shared/utils/localDate';
import { formatRecordedTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';

type LoadState =
  | { kind: 'loading' | 'error'; failed: boolean }
  | { kind: 'ready'; source: EntryRecords };

type SaveState = { kind: 'idle' | 'saving' | 'error' | 'conflict' | 'saved'; error: string | null };

/** 编辑动作的唯一入口：校验、加锁、事务及回读，确认成功后才导航返回。 */
export function useWeightEntryController(period: RecordPeriod, recordDate?: string) {
  const router = useRouter();
  const focused = useIsFocused();
  const { settings } = useAppSettings();
  const locales = useLocales();

  const { appActive } = useMotionPreferences();

  const [openedAt] = useState(() => new Date());
  const [load, setLoad] = useState<LoadState>({ kind: 'loading', failed: false });
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle', error: null });
  const [value, setValue] = useState('');

  const loadRequest = useRef(0);
  const draft = useRef('');
  const locked = useRef(false);
  const closing = useRef(false);

  const mounted = useRef(true);
  const attempt = useRef<SaveWeightCommand | null>(null);

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];
  const weightUnit = settings?.weightUnit ?? 'kg';
  const unit = copy.unit.symbols[weightUnit];
  const dateKey = recordDate ?? localDateKey(openedAt);

  const source = load.kind === 'ready' ? load.source : null;
  const initialGrams = source?.current?.grams ?? source?.previous?.grams ?? null;
  const weightGrams = parseWeightInput(value, weightUnit, initialGrams);
  const active = focused && appActive;

  const busy = saveState.kind === 'saving' || saveState.kind === 'saved';

  const canSave =
    !!settings &&
    source !== null &&
    weightGrams !== null &&
    !busy &&
    active &&
    dateKey <= localDateKey(new Date()) &&
    saveState.kind !== 'conflict';

  const invalid = source !== null && value.length > 0 && weightGrams === null;
  const range = inputWeightRange(weightUnit);

  const errorRange = copy.entry.invalidRange
    .replace('{min}', range.min)
    .replace('{max}', range.max)
    .replace('{unit}', unit);

  const previous = source?.current ?? source?.previous;

  const previousText = (
    source?.current ? copy.entry.original : copy.entry[period].previous
  ).replace('{value}', previous ? `${formatWeight(previous.grams, weightUnit)} ${unit}` : '—');

  const time = formatRecordedTime(
    source?.current?.recordedAt ?? openedAt.getTime(),
    source?.current?.utcOffsetMinutes ?? -openedAt.getTimezoneOffset(),
  );

  usePreventRemove(saveState.kind === 'saving', () => {
    /* 保存进行时阻止返回，避免中途移除事务所属页面。 */
  });

  const key = useCallback(
    (keyValue: NumericKeyValue) => {
      if (
        locked.current ||
        closing.current ||
        !source ||
        !active ||
        saveState.kind === 'conflict'
      ) {
        return;
      }

      const normalized = appendWeightKey(draft.current, keyValue);

      if (normalized !== draft.current) {
        attempt.current = null;
      }

      draft.current = normalized;
      setValue(normalized);
    },
    [source, active, saveState],
  );

  const back = useCallback(() => {
    if (locked.current || closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(recordDate ? appRoutes.history : appRoutes.today);
    }
  }, [router, recordDate]);

  const save = useCallback(async () => {
    if (
      locked.current ||
      closing.current ||
      !canSave ||
      !source ||
      dateKey > localDateKey(new Date())
    ) {
      return;
    }

    const parsedGrams = parseWeightInput(draft.current, weightUnit, initialGrams);

    if (parsedGrams === null) {
      return;
    }

    locked.current = true;
    setSaveState((current) => ({ kind: 'saving', error: current.error }));

    try {
      const command: SaveWeightCommand = attempt.current ?? {
        date: dateKey,
        period,
        grams: parsedGrams,
        recordedAt: source.current?.recordedAt ?? openedAt.getTime(),
        utcOffsetMinutes: source.current?.utcOffsetMinutes ?? -openedAt.getTimezoneOffset(),
        updatedAt: Date.now(),
        expectedRevision: source.current?.revision ?? null,
        expectedMutationId: source.current?.mutationId ?? null,
        mutationId: randomUUID(),
      };

      attempt.current = command;

      const saveResult = await saveWeightRecord(command);

      if (!mounted.current) {
        return;
      }

      if (saveResult.kind === 'conflict') {
        setSaveState({ kind: 'conflict', error: copy.entry.conflict });
      } else {
        setSaveState({ kind: 'saved', error: null });
      }
    } catch {
      if (mounted.current) {
        setSaveState({ kind: 'error', error: copy.entry.saveError });
      }
    } finally {
      locked.current = false;
    }
  }, [canSave, source, dateKey, weightUnit, initialGrams, openedAt, copy, period]);

  const reload = useCallback(async () => {
    const request = ++loadRequest.current;

    setLoad((current) => ({ kind: 'loading', failed: 'failed' in current && current.failed }));

    try {
      const loaded = await readEntryRecords(dateKey, period);

      if (request !== loadRequest.current) {
        return;
      }

      const initialGrams = loaded.current?.grams ?? loaded.previous?.grams;
      const text = initialGrams == null ? '' : formatWeight(initialGrams, weightUnit);

      draft.current = text;
      setValue(text);
      setLoad({ kind: 'ready', source: loaded });
    } catch {
      if (request === loadRequest.current) {
        setLoad({ kind: 'error', failed: true });
      }
    }
  }, [dateKey, period, weightUnit]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    void reload();

    return () => {
      loadRequest.current += 1;
    };
  }, [reload]);

  useEffect(() => {
    // 先呈现已保存状态，让原生页面移除保护解除后再返回。
    if (saveState.kind !== 'saved' || !active || closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(recordDate ? appRoutes.history : appRoutes.today);
    }
  }, [saveState.kind, active, router, recordDate]);

  const entrySaveLabel = source?.current ? copy.entry.saveChanges : copy.entry.save;

  return {
    language,
    copy,
    unit,
    value,
    load,
    active,
    busy,
    canSave,
    invalid,
    errorRange,
    previousText,
    title: source?.current ? copy.entry[period].editTitle : copy.entry[period].title,
    periodLabel: `${copy.entry[period].period} · ${time}`,
    date: formatLocalDate(dateKey, language),

    saveLabel: busy ? copy.common.saving : entrySaveLabel,

    saveError: saveState.error,
    conflict: saveState.kind === 'conflict',
    key,
    back,
    save,
    retryLoad: reload,
  };
}
