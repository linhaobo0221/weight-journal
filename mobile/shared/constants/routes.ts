import type { Href } from 'expo-router';

export const rootRouteNames = {
  TABS: '(tabs)',
} as const;

export const tabRouteNames = {
  HISTORY: 'history',
  SETTINGS: 'settings',
  TODAY: 'today',
  TRENDS: 'trends',
} as const;

export const routes = {
  appLanguage: '/app-language' as Href,
  height: '/height' as Href,
  dataPrivacy: '/data-privacy' as Href,
  eveningReminderTime: '/evening-reminder-time' as Href,
  eveningWeight: (dateKey: string) =>
    ({ params: { dateKey }, pathname: '/evening-weight' }) as Href,
  history: '/(tabs)/history' as Href,
  historyDay: (dateKey: string) => ({ params: { dateKey }, pathname: '/history-day' }) as Href,
  historyEveningWeight: (dateKey: string) =>
    ({ params: { dateKey }, pathname: '/history-evening-weight' }) as Href,
  historyMorningWeight: (dateKey: string) =>
    ({ params: { dateKey }, pathname: '/history-morning-weight' }) as Href,
  initialSetup: '/initial-setup' as Href,
  exportBackup: '/export-backup' as Href,
  morningReminderTime: '/morning-reminder-time' as Href,
  morningWeight: (dateKey: string) =>
    ({ params: { dateKey }, pathname: '/morning-weight' }) as Href,
  restoreBackup: '/restore-backup' as Href,
  settings: '/(tabs)/settings' as Href,
  targetWeight: '/target-weight' as Href,
  today: '/(tabs)/today' as Href,
  trends: '/(tabs)/trends' as Href,
  weightUnit: '/weight-unit' as Href,
} as const;
