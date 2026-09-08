import { useCallback, useEffect, useRef, useState } from 'react';
import { BackupError, type BackupSummary } from '@/features/settings/model/backupData';
import type { BackupImageSize } from '@/features/settings/model/backupImage';
import type { RenderBackupImage } from '@/features/settings/use-cases/saveEncryptedBackup';

export type BackupRenderRequest = Readonly<{ summary: BackupSummary; size: BackupImageSize }>;

/** 仅保存中的一次渲染挂载 SVG；base64 直接交给用例，不进入 React 状态。 */
export function useBackupImageRenderer() {
  const [request, setRequest] = useState<BackupRenderRequest | null>(null);

  const pending = useRef<{
    resolve: (base64: string) => void;
    reject: (error: Error) => void;
  } | null>(null);

  const render = useCallback<RenderBackupImage>(({ summary, size, signal }) => {
    if (pending.current || signal.aborted) {
      return Promise.reject(new BackupError('save'));
    }

    return new Promise((resolve, reject) => {
      pending.current = { resolve, reject };
      setRequest({ summary, size });
    });
  }, []);

  const ready = useCallback((base64: string) => {
    pending.current?.resolve(base64);
    pending.current = null;
    setRequest(null);
  }, []);

  const failed = useCallback(() => {
    pending.current?.reject(new BackupError('save'));
    pending.current = null;
    setRequest(null);
  }, []);

  useEffect(
    () => () => {
      pending.current?.reject(new Error('BACKUP_CANCELLED'));
      pending.current = null;
    },
    [],
  );

  return { request, render, ready, failed };
}
