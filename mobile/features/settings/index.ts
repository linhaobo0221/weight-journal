/** Public contracts; getAppDatabase is for SQLite adapters only, never for UI consumers. */

export {
  readNotificationPermission,
  requestNotificationPermission,
} from './api/localNotifications';
export { getSettingsDatabase as getAppDatabase } from './api/settingsDatabase';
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
