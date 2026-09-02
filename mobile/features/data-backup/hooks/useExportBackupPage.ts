import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppLocale } from '@/shared/constants/translations';

import {
  type BackupErrorCode,
  backupImageModule,
  type GeneratedBackupImage,
} from '../backupImageModule';

type ExportOperation = 'generating' | 'idle' | 'saving';

export function useExportBackupPage(locale: AppLocale) {
  const [confirmation, setConfirmation] = useState('');
  const [errorCode, setErrorCode] = useState<BackupErrorCode | null>(null);
  const [generatedBackup, setGeneratedBackup] = useState<GeneratedBackupImage | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [operation, setOperation] = useState<ExportOperation>('idle');
  const [passphrase, setPassphrase] = useState('');
  const generatedFileUriRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const operationRef = useRef<ExportOperation>('idle');
  const passphraseValidation = backupImageModule.validatePassphrase(passphrase);
  const confirmationMatches =
    backupImageModule.normalizePassphrase(passphrase) ===
    backupImageModule.normalizePassphrase(confirmation);
  const canGenerate =
    operation === 'idle' && passphraseValidation === 'valid' && confirmationMatches;

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      backupImageModule.deleteTemporaryFile(generatedFileUriRef.current);
      generatedFileUriRef.current = null;
    };
  }, []);

  const generateBackup = useCallback(async () => {
    setHasSubmitted(true);

    if (!canGenerate || operationRef.current !== 'idle') {
      return;
    }

    operationRef.current = 'generating';
    setErrorCode(null);
    setIsSaved(false);
    setOperation('generating');

    try {
      const nextBackup = await backupImageModule.generate(passphrase, locale);

      if (!isMountedRef.current) {
        backupImageModule.deleteTemporaryFile(nextBackup.fileUri);
        return;
      }

      backupImageModule.deleteTemporaryFile(generatedFileUriRef.current);
      generatedFileUriRef.current = nextBackup.fileUri;
      setGeneratedBackup(nextBackup);
      setPassphrase('');
      setConfirmation('');
      setHasSubmitted(false);
    } catch (error: unknown) {
      if (isMountedRef.current) {
        setErrorCode(backupImageModule.isError(error) ? error.code : 'generation-failed');
      }
    } finally {
      operationRef.current = 'idle';

      if (isMountedRef.current) {
        setOperation('idle');
      }
    }
  }, [canGenerate, locale, passphrase]);

  const saveBackup = useCallback(async () => {
    if (!generatedBackup || operationRef.current !== 'idle') {
      return;
    }

    operationRef.current = 'saving';
    setErrorCode(null);
    setIsSaved(false);
    setOperation('saving');

    try {
      await backupImageModule.saveToPhotoLibrary(generatedBackup.fileUri);

      if (isMountedRef.current) {
        setIsSaved(true);
      }
    } catch (error: unknown) {
      if (isMountedRef.current) {
        setErrorCode(backupImageModule.isError(error) ? error.code : 'write-failed');
      }
    } finally {
      operationRef.current = 'idle';

      if (isMountedRef.current) {
        setOperation('idle');
      }
    }
  }, [generatedBackup]);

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
