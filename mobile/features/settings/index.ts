/** 公开模块合同；getAppDatabase 仅供 SQLite Adapter 使用，UI 不得直接调用。 */

export {
  readNotificationPermission,
  requestNotificationPermission,
} from './api/localNotifications';
export { getSettingsDatabase as getAppDatabase } from './api/settingsDatabase';
export { persistInitialSettings, readSettings } from './api/settingsStorage';
export { AppSettingsProvider, useAppSettings } from './hooks/AppSettingsProvider';
export {
  getGoalMaxTick,
  getGoalTick,
  goalMinTick,
  goalPreviewGrams,
  goalTickToGrams,
} from './model/goalWeight';
export { clampHeight, heightRange } from './model/height';
export type {
  NotificationPermission,
  PermissionChoice,
  ReminderPeriod,
  ReminderPreference,
  SettingsDraft,
  UserSettings,
} from './model/userSettings';
export { isSettingsDraftValid } from './model/userSettings';
