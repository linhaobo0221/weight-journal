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
  historyDay: 'history-day',
  weightEntry: 'weight-entry',
} as const;
