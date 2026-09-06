/** Public contracts shared by startup and onboarding; private adapters stay behind this entry. */
export {
  readNotificationPermission,
  requestNotificationPermission,
} from './api/localNotifications';
export { persistInitialSettings, readSettings } from './api/settingsStorage';
export { AppSettingsProvider, useAppSettings } from './hooks/AppSettingsProvider';
export type {
  NotificationPermission,
  PermissionChoice,
  ReminderPeriod,
  ReminderPreference,
  SettingsDraft,
  UserSettings,
} from './model/userSettings';
export { isSettingsDraftValid } from './model/userSettings';
