import { File } from 'expo-file-system';
import {
  launchImageLibraryAsync,
  UIImagePickerPreferredAssetRepresentationMode,
} from 'expo-image-picker';
import { extractBackupImage } from '@/features/settings/api/backupImageCarrier';
import { throwIfBackupCancelled } from '@/features/settings/api/backupScheduling';
import { RestoreError, restoreImageLimitBytes } from '@/features/settings/model/restoreBackup';

/** Current + quality 1 走系统原件复制路径；不要求相册全库读写权限。 */
export async function selectRestoreImage(): Promise<string | null> {
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    allowsMultipleSelection: false,
    quality: 1,
    preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Current,
    shouldDownloadFromNetwork: false,
    base64: false,
    exif: false,
  });

  if (result.canceled) {
    return null;
  }

  const image = result.assets[0];

  if (!image?.uri) {
    throw new RestoreError('read');
  }

  return image.uri;
}

export async function readRestoreImage({
  uri,
  signal,
}: Readonly<{ uri: string; signal: AbortSignal }>): Promise<Uint8Array> {
  throwIfBackupCancelled(signal);

  const file = new File(uri);

  if (!file.exists || file.size <= 0 || file.size > restoreImageLimitBytes) {
    throw new RestoreError('image');
  }

  const png = await file.bytes();

  try {
    throwIfBackupCancelled(signal);

    if (png.length > restoreImageLimitBytes) {
      throw new RestoreError('image');
    }

    return await extractBackupImage({ png, signal });
  } finally {
    png.fill(0);
  }
}
