import { Redirect } from 'expo-router';

import InitialSetupPage from '@/features/onboarding/pages/InitialSetupPage';
import { routes } from '@/shared/constants/routes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';

export default function InitialSetupRoute() {
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  return settingsQuery.data.onboardingCompleted ? (
    <Redirect href={routes.today} />
  ) : (
    <InitialSetupPage initialSettings={settingsQuery.data} />
  );
}
