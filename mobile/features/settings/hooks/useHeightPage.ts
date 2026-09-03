import { useCallback, useState } from 'react';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import { isHeightCm, normalizeHeightCm } from '@/infra/app-data/profileSettings';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
import { useSingleDecimalInput } from '@/shared/hooks/useSingleDecimalInput';

export function useHeightPage(initialHeight: string | null, onboardingCompleted: boolean) {
  const { isRunning: isSaving, hasError: saveError, run } = useAsyncOperation();
  // Keep the form's baseline stable while a successful write refreshes the page behind it.
  const [savedHeightAtEntry] = useState(initialHeight);
  const input = useSingleDecimalInput(initialHeight ?? '');
  const canSave =
    isHeightCm(input.displayValue) && normalizeHeightCm(input.displayValue) !== savedHeightAtEntry;

  const navigateBack = useBackNavigation(
    onboardingCompleted ? routes.settings : routes.initialSetup,
  );

  const save = useCallback(
    async (height: string | null) => {
      if (height !== null && !isHeightCm(height)) return;
      await run('saving', () => appDataRepository.saveHeightCm(height), {
        onSuccess: navigateBack,
      });
    },
    [navigateBack, run],
  );

  return {
    ...input,
    canClear: savedHeightAtEntry !== null,
    canSave,
    isSaving,
    saveError,
    handleBackPress: navigateBack,
    handleClearPress: () => {
      if (savedHeightAtEntry !== null) void save(null);
    },
    handleSavePress: () => {
      if (canSave) void save(input.displayValue);
    },
  };
}
