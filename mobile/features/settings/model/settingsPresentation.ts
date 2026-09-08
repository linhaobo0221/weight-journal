import { type DayRecords, goalProgress } from '@/features/records';
import type { UserSettings } from '@/features/settings/model/userSettings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { formatLocalTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';

export type SettingsPresentation = {
  height: string;
  unit: string;
  languageName: string;
  languageOfName: AppLanguage;
  goal: { value: string; remaining: string; percent: number | null };
  reminderTimes: { morning: string; evening: string };
};

type PresentationInput = {
  readonly settings: UserSettings;
  readonly records: DayRecords | null;
  readonly language: AppLanguage;
  readonly copy: Translations;
};

/** 各语言名称按文字本身取字体，跟随系统保留真实偏好而不冒充手动选择。 */
function presentLanguageName({ settings, language, copy }: PresentationInput): {
  languageName: string;
  languageOfName: AppLanguage;
} {
  switch (settings.language) {
    case 'zh-CN':
      return { languageName: copy.language.chinese, languageOfName: 'zh-CN' };
    case 'ja':
      return { languageName: copy.language.japanese, languageOfName: 'ja' };
    case 'en':
      return { languageName: copy.language.english, languageOfName: 'en' };
    default:
      return { languageName: copy.language.system, languageOfName: language };
  }
}

/** 设置页与今天共用起点和目标公式，只有显示阶段才换算单位。 */
export function presentSettings(input: PresentationInput): SettingsPresentation {
  const { settings, records, copy } = input;
  const unit = copy.unit.symbols[settings.weightUnit];
  const goalGrams = settings.goalWeightGrams;
  const latestGrams = records?.latest?.grams ?? null;

  const remaining =
    goalGrams === null || latestGrams === null
      ? '—'
      : `${formatWeight(Math.abs(latestGrams - goalGrams), settings.weightUnit)} ${unit}`;

  return {
    height: settings.heightCm === null ? copy.completion.unset : `${settings.heightCm} cm`,
    unit,
    ...presentLanguageName(input),

    goal: {
      value: goalGrams === null ? '—' : formatWeight(goalGrams, settings.weightUnit),
      remaining: copy.settings.goalRemaining.replace('{value}', remaining),

      percent: goalProgress({
        firstGrams: records?.first?.grams ?? null,
        latestGrams,
        goalGrams,
      }),
    },

    reminderTimes: {
      morning: `${formatLocalTime(settings.reminders.morning.minuteOfDay)} ›`,
      evening: `${formatLocalTime(settings.reminders.evening.minuteOfDay)} ›`,
    },
  };
}

/** 开关偏好、系统权限和安排失败是三个独立事实，不能互相覆盖。 */
export function settingsNotificationNotice(
  settings: Readonly<UserSettings> | null,
): 'permission' | 'unknown' | null {
  if (!settings || (!settings.reminders.morning.enabled && !settings.reminders.evening.enabled)) {
    return null;
  }

  if (settings.notification.allowed === false) {
    return 'permission';
  }

  if (settings.notification.allowed === null) {
    return 'unknown';
  }

  return null;
}
