import { useCallback, useState } from 'react';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';

export type HistoryDeleteDialogMode = 'confirmation' | 'error';

type UseDeleteHistoryDayOptions = {
  dateKey: string;
  onDeleted: () => void;
};

/** Owns A15's confirmed, whole-day deletion without exposing SQLite to the page. */
export function useDeleteHistoryDay({ dateKey, onDeleted }: UseDeleteHistoryDayOptions) {
  const { isBusy, isRunning: isDeleting, run } = useAsyncOperation();
  const [dialogMode, setDialogMode] = useState<HistoryDeleteDialogMode | null>(null);

  const confirmDelete = useCallback(async () => {
    await run('saving', () => appDataRepository.deleteDayRecords(dateKey), {
      lockOnSuccess: true,
      onSuccess: onDeleted,
      onError: () => setDialogMode('error'),
    });
  }, [dateKey, onDeleted, run]);

  const requestDelete = useCallback(() => {
    if (isBusy()) {
      return;
    }

    setDialogMode('confirmation');
  }, [isBusy]);

  const dismissDialog = useCallback(() => {
    if (!isBusy()) {
      setDialogMode(null);
    }
  }, [isBusy]);

  return {
    confirmDelete,
    dialogMode,
    dismissDialog,
    isDeleting,
    requestDelete,
  };
}
