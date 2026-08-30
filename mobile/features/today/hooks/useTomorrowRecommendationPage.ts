import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { routes } from '@/shared/constants/routes';

export function useTomorrowRecommendationPage() {
  const router = useRouter();

  const handleBackPress = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.today);
  }, [router]);

  return { handleBackPress };
}
