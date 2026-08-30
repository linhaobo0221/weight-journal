import { Redirect } from 'expo-router';

import { useReadyAppData } from '@/features/app-data/context/AppDataContext';
import InitialSetupPage from '@/features/onboarding/pages/InitialSetupPage';
import { routes } from '@/shared/constants/routes';

export default function InitialSetupRoute() {
  const { settings } = useReadyAppData();

  return settings.onboardingCompleted ? <Redirect href={routes.today} /> : <InitialSetupPage />;
}
