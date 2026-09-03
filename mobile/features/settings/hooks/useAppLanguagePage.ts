import { useCallback, useState } from 'react';
import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppLanguagePreference } from '@/infra/app-data/appDataTypes';
import { reminderService } from '@/infra/reminders/reminderService';
import { routes } from '@/shared/constants/routes';
import { useAsyncOperation } from '@/shared/hooks/useAsyncOperation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';

export function useAppLanguagePage(
  onboardingCompleted: boolean,
  systemLanguageCode: string | null,
) {
  const { isRunning: isSaving, hasError: saveError, run } = useAsyncOperation();
  const [reminderError, setReminderError] = useState(false);

  const navigateBack = useBackNavigation(
    onboardingCompleted ? routes.settings : routes.initialSetup,
  );

  const selectLanguage = useCallback(
    async (preference: AppLanguagePreference) => {
      await run(
        'saving',
        async () => {
          await appDataRepository.saveLanguagePreference(preference);
          try {
            await reminderService.reconcile(systemLanguageCode);
            return true;
          } catch {
            return false;
          }
        },
        {
          onStart: () => setReminderError(false),
          onSuccess: (remindersUpdated) => {
            if (remindersUpdated) navigateBack();
            else setReminderError(true);
          },
        },
      );
    },
    [navigateBack, run, systemLanguageCode],
  );

  return { handleBackPress: navigateBack, isSaving, reminderError, saveError, selectLanguage };
}
