import { useCallback, useRef, useState } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';

export type HistoryDeleteDialogMode = 'confirmation' | 'error';

type UseDeleteHistoryDayOptions = {
  dateKey: string;
  onDeleted: () => void;
};

/** Owns A15's confirmed, whole-day deletion without exposing SQLite to the page. */
export function useDeleteHistoryDay({ dateKey, onDeleted }: UseDeleteHistoryDayOptions) {
  const deletionPending = useRef(false);
  const [dialogMode, setDialogMode] = useState<HistoryDeleteDialogMode | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = useCallback(async () => {
    if (deletionPending.current) {
      return;
    }

    deletionPending.current = true;
    setIsDeleting(true);

    try {
      await appDataRepository.deleteDayRecords(dateKey);
      onDeleted();
    } catch {
      deletionPending.current = false;
      setIsDeleting(false);
      setDialogMode('error');
    }
  }, [dateKey, onDeleted]);

  const requestDelete = useCallback(() => {
    if (deletionPending.current) {
      return;
    }

    setDialogMode('confirmation');
  }, []);

  const dismissDialog = useCallback(() => {
    if (!deletionPending.current) {
      setDialogMode(null);
    }
  }, []);

  return {
    confirmDelete,
    dialogMode,
    dismissDialog,
    isDeleting,
    requestDelete,
  };
}
