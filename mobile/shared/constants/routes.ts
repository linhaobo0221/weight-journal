/** 引导完成后的页面入口；Expo Router 路由文件只负责接线。 */
export const appRoutes = {
  today: '/today',
  trends: '/trends',
  calendar: '/calendar',
  history: '/history',
  settings: '/settings',
  settingsGoal: '/settings/goal-weight',
  settingsHeight: '/settings/height',
  settingsUnit: '/settings/weight-unit',
  settingsReminderTime: '/settings/reminder-time',
  settingsLanguage: '/settings/language',
  dataPrivacy: '/data-privacy',
  backupPassword: '/backup-password',
  backupCreating: '/backup-creating',
  backupPreview: '/backup-preview',
  historyDay: '/history-day',
  weightEntry: '/weight-entry',
} as const;

export const appScreens = {
  tabs: '(tabs)',
  today: 'today',
  trends: 'trends',
  calendar: 'calendar',
  history: 'history',
  settings: 'settings',
  dataPrivacy: 'data-privacy',
  backupPassword: 'backup-password',
  backupCreating: 'backup-creating',
  backupPreview: 'backup-preview',
  historyDay: 'history-day',
  weightEntry: 'weight-entry',
} as const;
