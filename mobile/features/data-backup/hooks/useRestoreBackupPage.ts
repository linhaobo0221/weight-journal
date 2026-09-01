import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppLocale } from '@/shared/constants/translations';

import {
  type BackupErrorCode,
  type BackupRestoreResult,
  backupImageModule,
  type SelectedBackupImage,
  type VerifiedBackupImage,
} from '../backupImageModule';

type RestoreOperation = 'idle' | 'restoring' | 'selecting' | 'verifying';

export function useRestoreBackupPage(locale: AppLocale) {
  const isMountedRef = useRef(true);
  const [errorCode, setErrorCode] = useState<BackupErrorCode | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [operation, setOperation] = useState<RestoreOperation>('idle');
  const [passphrase, setPassphrase] = useState('');
  const [restoreResult, setRestoreResult] = useState<BackupRestoreResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedBackupImage | null>(null);
  const [verifiedBackup, setVerifiedBackup] = useState<VerifiedBackupImage | null>(null);
  const operationRef = useRef<RestoreOperation>('idle');
  const passphraseValidation = backupImageModule.validatePassphrase(passphrase);
  const canVerify =
    operation === 'idle' && selectedImage !== null && passphraseValidation === 'valid';

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const selectImage = useCallback(async () => {
    if (operationRef.current !== 'idle') {
      return;
    }

    operationRef.current = 'selecting';
    setErrorCode(null);
    setOperation('selecting');

    try {
      const selection = await backupImageModule.select();

      if (!isMountedRef.current) {
        return;
      }

      if (selection) {
        setSelectedImage(selection);
        setVerifiedBackup(null);
        setRestoreResult(null);
        setPassphrase('');
        setHasSubmitted(false);
      }
    } catch (error: unknown) {
      if (isMountedRef.current) {
        setErrorCode(backupImageModule.isError(error) ? error.code : 'read-failed');
      }
    } finally {
      operationRef.current = 'idle';
      if (isMountedRef.current) {
        setOperation('idle');
      }
    }
  }, []);

  const verifyBackup = useCallback(async () => {
    setHasSubmitted(true);

    if (!canVerify || !selectedImage || operationRef.current !== 'idle') {
      return;
    }

    operationRef.current = 'verifying';
    setErrorCode(null);
    setOperation('verifying');

    try {
      const verified = await backupImageModule.verify(selectedImage.uri, passphrase);

      if (!isMountedRef.current) {
        return;
      }

      setVerifiedBackup(verified);
      setPassphrase('');
      setHasSubmitted(false);
    } catch (error: unknown) {
      if (isMountedRef.current) {
        setVerifiedBackup(null);
        setErrorCode(backupImageModule.isError(error) ? error.code : 'authentication-failed');
      }
    } finally {
      operationRef.current = 'idle';
      if (isMountedRef.current) {
        setOperation('idle');
      }
    }
  }, [canVerify, passphrase, selectedImage]);

  const restoreBackup = useCallback(async () => {
    if (!verifiedBackup || operationRef.current !== 'idle') {
      return;
    }

    operationRef.current = 'restoring';
    setErrorCode(null);
    setOperation('restoring');

    try {
      const result = await backupImageModule.restore(verifiedBackup, locale);

      if (!isMountedRef.current) {
        return;
      }

      setRestoreResult(result);
      setVerifiedBackup(null);
    } catch (error: unknown) {
      if (isMountedRef.current) {
        setErrorCode(backupImageModule.isError(error) ? error.code : 'restore-failed');
      }
    } finally {
      operationRef.current = 'idle';
      if (isMountedRef.current) {
        setOperation('idle');
      }
    }
  }, [locale, verifiedBackup]);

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
