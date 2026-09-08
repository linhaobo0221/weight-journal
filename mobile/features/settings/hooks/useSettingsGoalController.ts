import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type DayRecords, readDayRecords } from '@/features/records';
import { persistGoalWeight, readSettings } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import {
  type GoalWeightCommand,
  getGoalMaxTick,
  getGoalTick,
  goalMinTick,
  goalPreviewGrams,
  goalTickToGrams,
} from '@/features/settings/model/goalWeight';
import { presentSettingsGoal } from '@/features/settings/model/settingsGoalPresentation';
import type { UserSettings } from '@/features/settings/model/userSettings';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { useRuler } from '@/shared/hooks/useRuler';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';

type SaveState = 'idle' | 'saving' | 'error' | 'conflict' | 'saved';

/** 独立编辑会话固定原目标和单位，只有保存按钮提交本页草稿。 */
export function useSettingsGoalController() {
  const router = useRouter();
  const focused = useIsFocused();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const { appActive, reduceMotion } = useMotionPreferences();

  const [source, setSource] = useState<UserSettings | null>(null);
  const [goalGrams, setGoalGrams] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const [records, setRecords] = useState<DayRecords | null>(null);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [recordsError, setRecordsError] = useState(false);
  const [dateKey, setDateKey] = useState(() => localDateKey(new Date()));

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);

  const sourceRequest = useRef(0);
  const recordsRequest = useRef(0);
  const draftGrams = useRef<number | null>(null);
  const attempt = useRef<GoalWeightCommand | null>(null);

  const active = focused && appActive;
  const busy = saveState === 'saving' || saveState === 'saved';
  const editable = active && source !== null && !loading && saveState === 'idle';

  const weightUnit = source?.weightUnit ?? settings?.weightUnit ?? 'kg';
  const value = getGoalTick(goalGrams ?? goalPreviewGrams, weightUnit);
  const maxTick = getGoalMaxTick(weightUnit);

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];
  const unit = copy.unit.symbols[weightUnit];
  const presentation = presentSettingsGoal({ goalGrams, weightUnit, records, copy });

  const commitRuler = useCallback(
    (tick: number) => {
      if (!mounted.current || locked.current || closing.current || attempt.current) {
        return;
      }

      const grams = goalTickToGrams(tick, weightUnit);

      draftGrams.current = grams;
      setGoalGrams(grams);
    },
    [weightUnit],
  );

  const ruler = useRuler({
    initialValue: value,
    min: goalMinTick,
    max: maxTick,
    fractionDigits: 1,
    active: editable,
    reduceMotion,
    unselected: goalGrams === null,
    onCommit: commitRuler,
  });

  const { stop, setValue } = ruler;

  usePreventRemove(saveState === 'saving', () => {
    /* 事务和结果确认完成前不能移除编辑页，避免保存过程被返回动作截断。 */
  });

  const loadSession = useCallback(async () => {
    if (locked.current || closing.current) {
      return;
    }

    const request = ++sourceRequest.current;

    setLoading(true);

    try {
      const saved = await readSettings();

      if (!saved) {
        throw new Error('MISSING_SAVED_SETTINGS');
      }

      if (request === sourceRequest.current && mounted.current) {
        // 冲突时仅由用户明确重读开始新会话；普通聚焦刷新不覆盖草稿。
        draftGrams.current = saved.goalWeightGrams;
        attempt.current = null;
        setSource(saved);
        setGoalGrams(saved.goalWeightGrams);
        setSaveState('idle');
        setLoadError(false);
      }
    } catch {
      if (request === sourceRequest.current && mounted.current) {
        setLoadError(true);
      }
    } finally {
      if (request === sourceRequest.current && mounted.current) {
        setLoading(false);
      }
    }
  }, []);

  const refreshRecords = useCallback(async () => {
    if (!active) {
      return;
    }

    const request = ++recordsRequest.current;

    setRecordsLoading(true);

    try {
      const saved = await readDayRecords(dateKey);

      if (request === recordsRequest.current && mounted.current) {
        setRecords(saved);
        setRecordsError(false);
      }
    } catch {
      if (request === recordsRequest.current && mounted.current) {
        setRecordsError(true);
      }
    } finally {
      if (request === recordsRequest.current && mounted.current) {
        setRecordsLoading(false);
      }
    }
  }, [active, dateKey]);

  const adjust = useCallback(
    (direction: 1 | -1) => {
      if (!editable || locked.current || closing.current) {
        return;
      }

      const tick = stop() + direction;

      setValue(tick);
      commitRuler(tick);
    },
    [editable, stop, setValue, commitRuler],
  );

  const clear = useCallback(() => {
    if (!editable || locked.current || closing.current) {
      return;
    }

    // 先取消旧手势回调，清空草稿后不允许迟到的刻度恢复目标。
    setValue(getGoalTick(goalPreviewGrams, weightUnit));
    draftGrams.current = null;
    setGoalGrams(null);
  }, [editable, setValue, weightUnit]);

  const back = useCallback(() => {
    if (locked.current || closing.current || !active) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.settings);
    }
  }, [active, router]);

  const save = useCallback(async () => {
    if (
      locked.current ||
      closing.current ||
      !active ||
      !source ||
      loading ||
      saveState === 'conflict' ||
      saveState === 'saved'
    ) {
      return;
    }

    // 停止先于加锁，以同步提交尚未到达 React 的最终手势刻度。
    stop();
    locked.current = true;
    setSaveState('saving');

    const command: GoalWeightCommand = attempt.current ?? {
      goalWeightGrams: draftGrams.current,
      expectedGoalWeightGrams: source.goalWeightGrams,
      weightUnit: source.weightUnit,
    };

    attempt.current = command;

    try {
      const result = await persistGoalWeight(command);

      if (result.kind === 'conflict') {
        if (mounted.current) {
          setSaveState('conflict');
        }

        return;
      }

      await reloadSettings();

      if (mounted.current) {
        setSaveState('saved');
      }
    } catch {
      if (mounted.current) {
        setSaveState('error');
      }
    } finally {
      locked.current = false;
    }
  }, [active, source, loading, saveState, stop, reloadSettings]);

  useLocalDateRefresh(active, setDateKey);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      sourceRequest.current += 1;
      recordsRequest.current += 1;
    };
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (source) {
      setValue(getGoalTick(source.goalWeightGrams ?? goalPreviewGrams, source.weightUnit));
    }
  }, [source, setValue]);

  useEffect(() => {
    void refreshRecords();

    return () => {
      recordsRequest.current += 1;
    };
  }, [refreshRecords]);

  useEffect(() => {
    // 等页面移除保护解除，并回到前台当前 Tab 后，再执行原导航栈的返回。
    if (saveState === 'saved' && active) {
      back();
    }
  }, [saveState, active, back]);

  return {
    language,
    copy,
    unit,
    value,
    maxTick,
    ruler,
    presentation,
    active,
    busy,
    editable,
    loading,
    loadError,
    recordsError,
    recordsLoading: recordsLoading && records === null,
    ready: source !== null,
    unselected: goalGrams === null,
    clearPending: source?.goalWeightGrams != null && goalGrams === null,
    saveError: saveState === 'error',
    conflict: saveState === 'conflict',
    canSave: active && source !== null && !loading && !busy && saveState !== 'conflict',
    loadSession,
    refreshRecords,
    adjust,
    clear,
    back,
    save,
  };
}
