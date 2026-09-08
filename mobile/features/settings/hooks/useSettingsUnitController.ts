import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type DayRecords, readDayRecords } from '@/features/records';
import { persistWeightUnit } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import type { WeightUnitCommand } from '@/features/settings/model/weightUnit';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useLocalDateRefresh } from '@/shared/hooks/useLocalDateRefresh';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { localDateKey } from '@/shared/utils/localDate';
import { formatWeight, type WeightUnit } from '@/shared/utils/weight';

type SaveState = 'idle' | 'saving' | 'error' | 'conflict';

/** 点击即保存；选中状态与预览只使用 SQLite 发布的单位，没有引导草稿。 */
export function useSettingsUnitController() {
  const router = useRouter();
  const focused = useIsFocused();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const { appActive } = useMotionPreferences();

  const [dateKey, setDateKey] = useState(() => localDateKey(new Date()));
  const [records, setRecords] = useState<DayRecords | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);

  const readRequest = useRef(0);
  const attempt = useRef<WeightUnitCommand | null>(null);

  const active = focused && appActive;
  const busy = saveState === 'saving';
  const weightUnit = settings?.weightUnit ?? null;
  const editable = active && settings !== null && !loading && !loadError && saveState === 'idle';

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const value =
    records?.latest && weightUnit ? formatWeight(records.latest.grams, weightUnit) : '—';

  usePreventRemove(busy, () => {
    /* 回读与快照发布完成前保留页面，不能把尚未确认的单位当作保存成功。 */
  });

  const refresh = useCallback(async () => {
    if (!active || locked.current || closing.current || attempt.current) {
      return;
    }

    const request = ++readRequest.current;

    setLoading(true);

    try {
      const [savedRecords] = await Promise.all([readDayRecords(dateKey), reloadSettings()]);

      if (request === readRequest.current && mounted.current) {
        setRecords(savedRecords);
        setLoadError(false);
      }
    } catch {
      if (request === readRequest.current && mounted.current) {
        setLoadError(true);
      }
    } finally {
      if (request === readRequest.current && mounted.current) {
        setLoading(false);
      }
    }
  }, [active, dateKey, reloadSettings]);

  const saveUnit = useCallback(
    async (command: WeightUnitCommand) => {
      if (!active || locked.current || closing.current) {
        return;
      }

      locked.current = true;
      attempt.current = command;
      setSaveState('saving');

      try {
        const result = await persistWeightUnit(command);

        if (result.kind === 'conflict') {
          if (mounted.current) {
            setSaveState('conflict');
          }

          return;
        }

        await reloadSettings();

        attempt.current = null;

        if (mounted.current) {
          setSaveState('idle');
        }
      } catch {
        if (mounted.current) {
          setSaveState('error');
        }
      } finally {
        locked.current = false;
      }
    },
    [active, reloadSettings],
  );

  const chooseUnit = useCallback(
    (nextUnit: WeightUnit) => {
      if (!editable || !weightUnit || attempt.current || nextUnit === weightUnit) {
        return;
      }

      void saveUnit({ weightUnit: nextUnit, expectedWeightUnit: weightUnit });
    },
    [editable, weightUnit, saveUnit],
  );

  const retrySave = useCallback(() => {
    if (saveState === 'error' && attempt.current) {
      void saveUnit(attempt.current);
    }
  }, [saveState, saveUnit]);

  const reload = useCallback(() => {
    if (!active || locked.current || closing.current) {
      return;
    }

    // 只有用户明确重读才放弃冲突命令，自动聚焦刷新不能默默丢弃失败动作。
    attempt.current = null;
    setSaveState('idle');

    void refresh();
  }, [active, refresh]);

  const back = useCallback(() => {
    if (!active || locked.current || closing.current) {
      return;
    }

    closing.current = true;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(appRoutes.settings);
    }
  }, [active, router]);

  useLocalDateRefresh(active, setDateKey);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      readRequest.current += 1;
    };
  }, []);

  useEffect(() => {
    // 提交期间跳过的聚焦或跨日读取，在解锁后补齐最新记录。
    if (!busy) {
      void refresh();
    }

    return () => {
      readRequest.current += 1;
    };
  }, [refresh, busy]);

  return {
    language,
    copy,
    weightUnit,
    value,
    active,
    busy,
    editable,
    loading,
    loadError,
    saveError: saveState === 'error',
    conflict: saveState === 'conflict',
    chooseUnit,
    retrySave,
    reload,
    back,
  };
}
