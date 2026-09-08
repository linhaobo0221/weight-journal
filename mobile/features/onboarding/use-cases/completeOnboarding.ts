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
  if (!isSettingsDraftValid(draft)) {
    return { kind: 'invalid' };
  }

  try {
    // 前次 COMMIT 结果不确定时先回读，不能重复弹系统权限或覆盖已有设置。
    if (await readSettings()) {
      return { kind: 'saved' };
    }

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

/** 权限选择与整套引导设置只有一个权威提交入口。 */
export function completeOnboarding(
  draft: SettingsDraft,
  choice: PermissionChoice,
  channelName: string,
): Promise<CompletionResult> {
  if (!completion) {
    completion = submit(draft, choice, channelName).finally(() => {
      completion = null;
    });
  }

  return completion;
}
