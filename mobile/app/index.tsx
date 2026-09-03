import { Redirect } from 'expo-router';
import { routes } from '@/shared/constants/routes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';

export default function StartupRoute() {
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={settingsQuery.reload}
        variant="screen"
      />
    );
  }

  if (!settingsQuery.data) {
    return null;
  }

  return (
    <Redirect href={settingsQuery.data.onboardingCompleted ? routes.today : routes.initialSetup} />
  );
}
