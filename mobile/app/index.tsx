import { Redirect } from 'expo-router';

import { useReadyAppData } from '@/features/app-data/context/AppDataContext';
import { routes } from '@/shared/constants/routes';

export default function StartupRoute() {
  const { settings } = useReadyAppData();

  return <Redirect href={settings.onboardingCompleted ? routes.today : routes.initialSetup} />;
}
