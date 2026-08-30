export const APP_LOCALES = {
  CHINESE: 'zh-CN',
  JAPANESE: 'ja',
} as const;

export type AppLocale = (typeof APP_LOCALES)[keyof typeof APP_LOCALES];

export const DEFAULT_APP_LOCALE: AppLocale = APP_LOCALES.CHINESE;

export const translations = {
  [APP_LOCALES.CHINESE]: {
    initialSetup: {
      brandName: '轻衡',
      headline: '每天两次，\n轻松看懂体重变化',
      description: '记录晨重与晚重，清楚看到差额、目标进度与趋势，并生成次日饮食建议。',
      targetWeight: '目标体重',
      targetWeightValue: '58.0 kg',
      reminderPreference: '提醒偏好',
      morningReminder: '晨间提醒 (07:00)',
      eveningReminder: '晚间提醒 (21:30)',
      startRecording: '开始记录',
      dataSafety: '数据安全：保存在本地设备中，可随时导出或清除',
    },
  },
  [APP_LOCALES.JAPANESE]: {
    initialSetup: {
      brandName: '軽衡',
      headline: '1日2回、\n体重変化がよくわかる',
      description:
        '朝と夜の体重を記録し、差分・目標の進捗・推移を確認。翌日の食事提案も受け取れます。',
      targetWeight: '目標体重',
      targetWeightValue: '58.0 kg',
      reminderPreference: 'リマインダー',
      morningReminder: '朝の通知（07:00）',
      eveningReminder: '夜の通知（21:30）',
      startRecording: '記録を始める',
      dataSafety: 'データは端末内に保存。いつでも書き出し・削除できます',
    },
  },
} as const;

type InitialSetupTranslationKey =
  keyof (typeof translations)[typeof DEFAULT_APP_LOCALE]['initialSetup'];

export type TranslationKey = `initialSetup.${InitialSetupTranslationKey}`;
