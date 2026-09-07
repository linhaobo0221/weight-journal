import { useLocales } from 'expo-localization';
import { useEffect, useState } from 'react';
import { useAppSettings } from '@/features/settings';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { formatWeight } from '@/shared/utils/weight';

/** Presents committed settings and the local calendar date; no record data is fabricated. */
export function useTodayViewModel() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const { appActive } = useMotionPreferences();
  const [date, setDate] = useState(() => new Date());
  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );
  const copy = translations[language];
  const unit = copy.unit.symbols[settings?.weightUnit ?? 'kg'];
  const datePart = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('/');
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'short' }).format(date);
  const goal =
    settings?.goalWeightGrams == null
      ? copy.completion.unset
      : `${formatWeight(settings.goalWeightGrams, settings.weightUnit)} ${unit}`;

  useEffect(() => {
    if (!appActive) return;
    let timer: ReturnType<typeof setTimeout>;
    const refreshDate = () => {
      const now = new Date();
      setDate(now);
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refreshDate, nextDay.getTime() - now.getTime());
    };
    refreshDate();
    return () => clearTimeout(timer);
  }, [appActive]);

  return {
    ready: settings !== null,
    language,
    copy: copy.today,
    unit,
    goal,
    date: language === 'ja' ? `${datePart}（${weekday}）` : `${datePart} · ${weekday}`,
    status: copy.today.status.replace('{count}', '0'),
  };
}
