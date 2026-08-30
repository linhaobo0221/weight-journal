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
    navigation: {
      today: '今天',
      trends: '趋势',
      history: '历史',
      settings: '设置',
    },
    targetWeight: {
      title: '目标体重',
      back: '返回',
      currentWeightLabel: '当前 ',
      currentWeightValue: '61.8 kg',
      unit: 'kg',
      helperText: '目标只用于长期趋势参照，保存后可随时修改',
      achievementDate: '目标达成日期',
      unset: '未设置',
      save: '保存目标体重',
      guidance: '建议循序渐进设定目标，避免不必要的短期压力',
      decimalKey: '小数点',
      deleteKey: '删除一位',
    },
    today: {
      greetingEarlyMorning: '早上好',
      greetingMorning: '上午好',
      greetingNoon: '中午好',
      greetingAfternoon: '下午好',
      greetingEvening: '晚上好',
      morningWeight: '晨间体重',
      morningRecommendation: '建议 06:00 – 10:00',
      eveningWeight: '晚间体重',
      eveningRecommendation: '建议 19:00 – 23:00',
      weightPlaceholder: '--.- kg',
      enterWeight: '录入体重',
      goalProgressLabel: '已减重进度 ',
      goalProgressValue: '39%',
      goalRemainingLabel: '还差 ',
      goalRemainingValue: '3.8 kg',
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
    navigation: {
      today: '今日',
      trends: '推移',
      history: '履歴',
      settings: '設定',
    },
    targetWeight: {
      title: '目標体重',
      back: '戻る',
      currentWeightLabel: '現在 ',
      currentWeightValue: '61.8 kg',
      unit: 'kg',
      helperText: '目標は長期的な推移を見るための目安です。保存後もいつでも変更できます',
      achievementDate: '目標達成日',
      unset: '未設定',
      save: '目標を保存',
      guidance: '無理のない目標を設定し、短期間での過度な負担を避けましょう',
      decimalKey: '小数点',
      deleteKey: '1文字削除',
    },
    today: {
      greetingEarlyMorning: 'おはようございます',
      greetingMorning: 'おはようございます',
      greetingNoon: 'こんにちは',
      greetingAfternoon: 'こんにちは',
      greetingEvening: 'こんばんは',
      morningWeight: '朝の体重',
      morningRecommendation: '推奨 06:00〜10:00',
      eveningWeight: '夜の体重',
      eveningRecommendation: '推奨 19:00〜23:00',
      weightPlaceholder: '--.- kg',
      enterWeight: '体重を記録',
      goalProgressLabel: '目標までの進捗 ',
      goalProgressValue: '39%',
      goalRemainingLabel: 'あと ',
      goalRemainingValue: '3.8 kg',
    },
  },
} as const;

type TranslationSchema = (typeof translations)[typeof DEFAULT_APP_LOCALE];

export type TranslationKey = {
  [Section in keyof TranslationSchema]: `${Section & string}.${keyof TranslationSchema[Section] & string}`;
}[keyof TranslationSchema];
