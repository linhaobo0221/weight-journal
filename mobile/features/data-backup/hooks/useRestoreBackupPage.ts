import { useCallback, useState } from 'react';

import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';

import {
  type BackupErrorCode,
  type BackupRestoreResult,
  backupImageModule,
  type SelectedBackupImage,
  type VerifiedBackupImage,
} from '../backupImageModule';

type RestoreOperation = 'restoring' | 'selecting' | 'verifying';

export function useRestoreBackupPage(systemLanguageCode: string | null) {
  const { operation, run } = useAsyncOperation<RestoreOperation>();
  const [errorCode, setErrorCode] = useState<BackupErrorCode | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [restoreResult, setRestoreResult] = useState<BackupRestoreResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedBackupImage | null>(null);
  const [verifiedBackup, setVerifiedBackup] = useState<VerifiedBackupImage | null>(null);
  const passphraseValidation = backupImageModule.validatePassphrase(passphrase);
  const canVerify =
    operation === null && selectedImage !== null && passphraseValidation === 'valid';

  const selectImage = useCallback(async () => {
    await run('selecting', () => backupImageModule.select(), {
      onStart: () => setErrorCode(null),
      onSuccess: (selection) => {
        if (!selection) return;
        setSelectedImage(selection);
        setVerifiedBackup(null);
        setRestoreResult(null);
        setPassphrase('');
        setHasSubmitted(false);
      },
      onError: (error) =>
        setErrorCode(backupImageModule.isError(error) ? error.code : 'read-failed'),
    });
  }, [run]);

  const verifyBackup = useCallback(async () => {
    setHasSubmitted(true);
    if (!canVerify || !selectedImage) return;
    await run('verifying', () => backupImageModule.verify(selectedImage.uri, passphrase), {
      onStart: () => setErrorCode(null),
      onSuccess: (verified) => {
        setVerifiedBackup(verified);
        setPassphrase('');
        setHasSubmitted(false);
      },
      onError: (error) => {
        setVerifiedBackup(null);
        setErrorCode(backupImageModule.isError(error) ? error.code : 'authentication-failed');
      },
    });
  }, [canVerify, passphrase, run, selectedImage]);

  const restoreBackup = useCallback(async () => {
    if (!verifiedBackup) return;
    await run('restoring', () => backupImageModule.restore(verifiedBackup, systemLanguageCode), {
      onStart: () => setErrorCode(null),
      onSuccess: (result) => {
        setRestoreResult(result);
        setVerifiedBackup(null);
      },
      onError: (error) =>
        setErrorCode(backupImageModule.isError(error) ? error.code : 'restore-failed'),
    });
  }, [run, systemLanguageCode, verifiedBackup]);

  return {
    canVerify,
    errorCode,
    hasSubmitted,
    isRestoring: operation === 'restoring',
    isSelecting: operation === 'selecting',
    isVerifying: operation === 'verifying',
    passphrase,
    passphraseValidation,
    restoreBackup,
    restoreResult,
    selectImage,
    selectedImage,
    setPassphrase,
    verifiedBackup,
    verifyBackup,
  };
}
