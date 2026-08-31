import { Asset as BundledAsset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Asset as MediaAsset, requestPermissionsAsync } from 'expo-media-library';
import { Platform } from 'react-native';

import { BackupError, type SelectedBackupImage } from './backupTypes';

const MAX_BACKUP_IMAGE_BYTES = 20 * 1024 * 1024;
const APP_ICON_MODULE = require('../../../assets/images/icon.png') as number;

function assertNativePlatform(): void {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    throw new BackupError('unsupported-platform');
  }
}

function createFile(uri: string): File {
  try {
    return new File(uri);
  } catch (error: unknown) {
    throw new BackupError('read-failed', { cause: error });
  }
}

export async function loadAppIconPngBytes(): Promise<Uint8Array> {
  assertNativePlatform();

  try {
    const [asset] = await BundledAsset.loadAsync(APP_ICON_MODULE);
    const uri = asset.localUri ?? asset.uri;
    const bytes = await createFile(uri).bytes();

    if (bytes.length === 0 || bytes.length > MAX_BACKUP_IMAGE_BYTES) {
      bytes.fill(0);
      throw new BackupError('generation-failed');
    }

    return bytes;
  } catch (error: unknown) {
    if (error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('generation-failed', { cause: error });
  }
}

export function writeBackupImageFile(pngBytes: Uint8Array, fileName: string): string {
  assertNativePlatform();

  try {
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    file.write(pngBytes);
    return file.uri;
  } catch (error: unknown) {
    throw new BackupError('write-failed', { cause: error });
  }
}

export async function saveBackupImageToPhotoLibrary(fileUri: string): Promise<void> {
  assertNativePlatform();

  let permission: Awaited<ReturnType<typeof requestPermissionsAsync>>;

  try {
    permission = await requestPermissionsAsync(true, []);
  } catch (error: unknown) {
    throw new BackupError('permission-denied', { cause: error });
  }

  if (!permission.granted) {
    throw new BackupError('permission-denied');
  }

  try {
    await MediaAsset.create(fileUri);
  } catch (error: unknown) {
    throw new BackupError('write-failed', { cause: error });
  }
}

export async function selectBackupImage(): Promise<SelectedBackupImage | null> {
  assertNativePlatform();

  let result: ImagePicker.ImagePickerResult;

  try {
    result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      allowsMultipleSelection: false,
      mediaTypes: ['images'],
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Current,
      quality: 1,
      selectionLimit: 1,
    });
  } catch (error: unknown) {
    throw new BackupError('read-failed', { cause: error });
  }

  if (result.canceled) {
    return null;
  }

  const [asset] = result.assets;

  if (
    !asset ||
    (asset.mimeType !== undefined && asset.mimeType !== 'image/png') ||
    (asset.fileSize !== undefined && asset.fileSize > MAX_BACKUP_IMAGE_BYTES)
  ) {
    throw new BackupError('invalid-backup');
  }

  return {
    fileName: asset.fileName ?? null,
    height: asset.height,
    uri: asset.uri,
    width: asset.width,
  };
}

export async function readBackupImageFile(fileUri: string): Promise<Uint8Array> {
  assertNativePlatform();

  try {
    const file = createFile(fileUri);

    if (!file.exists || file.size <= 0 || file.size > MAX_BACKUP_IMAGE_BYTES) {
      throw new BackupError('invalid-backup');
    }

    return await file.bytes();
  } catch (error: unknown) {
    if (error instanceof BackupError) {
      throw error;
    }

    throw new BackupError('read-failed', { cause: error });
  }
}

export function deleteTemporaryBackupFile(fileUri: string | null): void {
  if (!fileUri) {
    return;
  }

  try {
    const file = new File(fileUri);

    if (file.exists) {
      file.delete();
    }
  } catch {
    // Cache cleanup is best-effort and never changes the user's backup or restore result.
  }
}
