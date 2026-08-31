import { Redirect } from 'expo-router';
import { routes } from '@/shared/constants/routes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';

export default function StartupRoute() {
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return null;
  }

  return (
    <Redirect href={settingsQuery.data.onboardingCompleted ? routes.today : routes.initialSetup} />
  );
}
