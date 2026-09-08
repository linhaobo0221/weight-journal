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

  if (!settings) return null;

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

/** Completion, launch and foreground share one bounded, restartable reconciliation. */
export function refreshNotifications(): Promise<UserSettings | null> {
  // A newer foreground request gets a fresh observation even if the previous one failed.
  const result = refreshQueue.then(reconcile);

  refreshQueue = result.then(
    () => undefined,
    () => undefined,
  );

  return result;
}
