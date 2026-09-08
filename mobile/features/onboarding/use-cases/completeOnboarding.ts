import {
  isSettingsDraftValid,
  type PermissionChoice,
  persistInitialSettings,
  readNotificationPermission,
  readSettings,
  requestNotificationPermission,
  type SettingsDraft,
} from '@/features/settings';

export type CompletionResult = { kind: 'saved' } | { kind: 'invalid' } | { kind: 'storage-error' };

let completion: Promise<CompletionResult> | null = null;

async function submit(
  draft: SettingsDraft,
  choice: PermissionChoice,
  channelName: string,
): Promise<CompletionResult> {
  if (!isSettingsDraftValid(draft)) return { kind: 'invalid' };

  try {
    // An uncertain prior COMMIT must not repeat a system prompt or overwrite settings.
    if (await readSettings()) return { kind: 'saved' };

    const permission =
      choice === 'requested'
        ? await requestNotificationPermission(channelName)
        : await readNotificationPermission();

    await persistInitialSettings(draft, permission, choice);

    return { kind: 'saved' };
  } catch {
    return { kind: 'storage-error' };
  }
}

/** Permission choice and the whole wizard have exactly one authoritative submit path. */
export function completeOnboarding(
  draft: SettingsDraft,
  choice: PermissionChoice,
  channelName: string,
): Promise<CompletionResult> {
  if (!completion)
    completion = submit(draft, choice, channelName).finally(() => {
      completion = null;
    });

  return completion;
}
