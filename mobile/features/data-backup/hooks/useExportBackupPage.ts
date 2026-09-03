import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppLocale } from '@/shared/constants/translations';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';

import {
  type BackupErrorCode,
  backupImageModule,
  type GeneratedBackupImage,
} from '../backupImageModule';

type ExportOperation = 'generating' | 'saving';

export function useExportBackupPage(locale: AppLocale) {
  const { operation, run } = useAsyncOperation<ExportOperation>();
  const [confirmation, setConfirmation] = useState('');
  const [errorCode, setErrorCode] = useState<BackupErrorCode | null>(null);
  const [generatedBackup, setGeneratedBackup] = useState<GeneratedBackupImage | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const generatedFileUri = useRef<string | null>(null);
  const passphraseValidation = backupImageModule.validatePassphrase(passphrase);
  const confirmationMatches =
    backupImageModule.normalizePassphrase(passphrase) ===
    backupImageModule.normalizePassphrase(confirmation);
  const canGenerate = operation === null && passphraseValidation === 'valid' && confirmationMatches;

  useEffect(
    () => () => {
      backupImageModule.deleteTemporaryFile(generatedFileUri.current);
      generatedFileUri.current = null;
    },
    [],
  );

  const generateBackup = useCallback(async () => {
    setHasSubmitted(true);
    if (!canGenerate) return;
    await run('generating', () => backupImageModule.generate(passphrase, locale), {
      onStart: () => {
        setErrorCode(null);
        setIsSaved(false);
      },
      onSuccess: (nextBackup) => {
        backupImageModule.deleteTemporaryFile(generatedFileUri.current);
        generatedFileUri.current = nextBackup.fileUri;
        setGeneratedBackup(nextBackup);
        setPassphrase('');
        setConfirmation('');
        setHasSubmitted(false);
      },
      onDiscard: (nextBackup) => backupImageModule.deleteTemporaryFile(nextBackup.fileUri),
      onError: (error) =>
        setErrorCode(backupImageModule.isError(error) ? error.code : 'generation-failed'),
    });
  }, [canGenerate, locale, passphrase, run]);

  const saveBackup = useCallback(async () => {
    if (!generatedBackup) return;
    await run('saving', () => backupImageModule.saveToPhotoLibrary(generatedBackup.fileUri), {
      onStart: () => {
        setErrorCode(null);
        setIsSaved(false);
      },
      onSuccess: () => setIsSaved(true),
      onError: (error) =>
        setErrorCode(backupImageModule.isError(error) ? error.code : 'write-failed'),
    });
  }, [generatedBackup, run]);

  return {
    canGenerate,
    confirmation,
    confirmationMatches,
    errorCode,
    generateBackup,
    generatedBackup,
    hasSubmitted,
    isGenerating: operation === 'generating',
    isSaved,
    isSaving: operation === 'saving',
    passphrase,
    passphraseValidation,
    saveBackup,
    setConfirmation,
    setPassphrase,
  };
}
