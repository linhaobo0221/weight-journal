import { getLocales } from 'expo-localization';
import {
  applyLocalReminders,
  readNotificationPermission,
} from '@/features/settings/api/localNotifications';
import {
  readSettings,
  updateNotificationObservation,
} from '@/features/settings/api/settingsStorage';
import type { UserSettings } from '@/features/settings/model/userSettings';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';

let refreshQueue: Promise<void> = Promise.resolve();

async function reconcile(): Promise<UserSettings | null> {
  const settings = await readSettings();

  if (!settings) {
    return null;
  }

  const permission = await readNotificationPermission();

  await updateNotificationObservation(permission, 'pending');

  const language = resolveLanguage(
    settings.language,
    getLocales().map((locale) => locale.languageTag),
  );

  try {
    await applyLocalReminders(settings, permission, translations[language]);
    await updateNotificationObservation(permission, 'synced');
  } catch {
    await updateNotificationObservation(permission, 'error');
  }

  return readSettings();
}

/** 引导完成、启动和前台恢复共用有界、可重试的通知协调入口。 */
export function refreshNotifications(): Promise<UserSettings | null> {
  // 新一次前台请求必须重新观察权限，前次失败不能吞掉本次核对。
  const refreshPromise = refreshQueue.then(reconcile);

  refreshQueue = refreshPromise.then(
    () => undefined,
    () => undefined,
  );

  return refreshPromise;
}
