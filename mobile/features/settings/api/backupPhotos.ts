import { randomUUID } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { Asset, getPermissionsAsync, requestPermissionsAsync } from 'expo-media-library';
import { Platform } from 'react-native';
import { throwIfBackupCancelled } from '@/features/settings/api/backupScheduling';
import { BackupError } from '@/features/settings/model/backupData';

export async function requestBackupPhotoPermission(): Promise<void> {
  // 当前 Expo 从 Android 11 起使用 MediaStore；旧适配器仍需要写入权限。
  if (Platform.OS === 'android' && Number(Platform.Version) >= 30) {
    return;
  }

  let permission = await getPermissionsAsync(true, []);

  if (!permission.granted && permission.canAskAgain) {
    permission = await requestPermissionsAsync(true, []);
  }

  if (!permission.granted) {
    throw new BackupError('permission');
  }
}

/** 相册接收原始 PNG 文件；不能经由 UIImage/JPEG 重编码再保存。 */
export async function saveBackupPhoto({
  png,
  signal,
}: Readonly<{
  png: Uint8Array;
  signal: AbortSignal;
}>): Promise<void> {
  throwIfBackupCancelled(signal);

  const file = new File(Paths.cache, `daily-weight-backup-${randomUUID()}.png`);

  try {
    file.create();
    file.write(png);
    throwIfBackupCancelled(signal);

    await Asset.create(file.uri);
  } finally {
    try {
      if (file.exists) {
        file.delete();
      }
    } catch {
      // 清理 cache 失败不能让已保存成功的相册操作显示失败并再次保存。
    }
  }
}
