import { useLocales } from 'expo-localization';
import { useIsFocused, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { persistHeight, readSettings } from '@/features/settings/api/settingsStorage';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { clampHeight, type HeightCommand, heightRange } from '@/features/settings/model/height';
import type { UserSettings } from '@/features/settings/model/userSettings';
import { appRoutes } from '@/shared/constants/routes';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useRuler } from '@/shared/hooks/useRuler';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

type SaveState = 'idle' | 'saving' | 'error' | 'conflict' | 'saved';

/** 身高为独立编辑会话；预览、清除和滑动均不提前改写已保存设置。 */
export function useSettingsHeightController() {
  const router = useRouter();
  const focused = useIsFocused();

  const { settings, reloadSettings } = useAppSettings();
  const locales = useLocales();
  const { appActive, reduceMotion } = useMotionPreferences();

  const [source, setSource] = useState<Readonly<UserSettings> | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const mounted = useRef(true);
  const locked = useRef(false);
  const closing = useRef(false);

  const sourceRequest = useRef(0);
  const draftHeightCm = useRef<number | null>(null);
  const attempt = useRef<HeightCommand | null>(null);

  const active = focused && appActive;
  const busy = saveState === 'saving' || saveState === 'saved';
  const editable = active && source !== null && !loading && saveState === 'idle';
  const valueCm = heightCm ?? heightRange.initial;

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language];

  const commitRuler = useCallback((selectedCm: number) => {
    if (!mounted.current || locked.current || closing.current || attempt.current) {
      return;
    }

    const nextHeightCm = clampHeight(selectedCm);

    draftHeightCm.current = nextHeightCm;
    setHeightCm(nextHeightCm);
  }, []);

  const ruler = useRuler({
    initialValue: valueCm,
    min: heightRange.min,
    max: heightRange.max,
    fractionDigits: 0,
    active: editable,
    reduceMotion,
    unselected: heightCm === null,
    onCommit: commitRuler,
  });

  const { stop, setValue } = ruler;

  usePreventRemove(saveState === 'saving', () => {
    /* 事务及回读完成前保留页面，返回不能中断尚未确认的保存。 */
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
        // 只有首次进入或用户明确重读会重置会话，前台快照更新不覆盖草稿。
        draftHeightCm.current = saved.heightCm;
        attempt.current = null;
        setSource(saved);
        setHeightCm(saved.heightCm);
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

  const adjust = useCallback(
    (direction: 1 | -1) => {
      if (!editable || locked.current || closing.current) {
        return;
      }

      const selectedCm = clampHeight(stop() + direction * heightRange.step);

      setValue(selectedCm);
      commitRuler(selectedCm);
    },
    [editable, stop, setValue, commitRuler],
  );

  const clear = useCallback(() => {
    if (!editable || locked.current || closing.current) {
      return;
    }

    // 取消旧手势代次后再清空，迟到的提交不能把身高重新填回。
    setValue(heightRange.initial);
    draftHeightCm.current = null;
    setHeightCm(null);
  }, [editable, setValue]);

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

    // 加锁前先同步最后刻度，不能提交上一帧的 React 草稿。
    stop();
    locked.current = true;
    setSaveState('saving');

    const command: HeightCommand = attempt.current ?? {
      heightCm: draftHeightCm.current,
      expectedHeightCm: source.heightCm,
    };

    attempt.current = command;

    try {
      const result = await persistHeight(command);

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

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      sourceRequest.current += 1;
    };
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (source) {
      setValue(source.heightCm ?? heightRange.initial);
    }
  }, [source, setValue]);

  useEffect(() => {
    // 等移除保护解除，且页面处于当前前台 Tab 后，再执行 slide 返回。
    if (saveState === 'saved' && active) {
      back();
    }
  }, [saveState, active, back]);

  return {
    language,
    copy,
    valueCm,
    ruler,
    active,
    busy,
    editable,
    loading,
    loadError,
    ready: source !== null,
    unselected: heightCm === null,
    clearPending: source?.heightCm != null && heightCm === null,
    saveError: saveState === 'error',
    conflict: saveState === 'conflict',
    canSave: active && source !== null && !loading && !busy && saveState !== 'conflict',
    loadSession,
    adjust,
    clear,
    back,
    save,
  };
}
