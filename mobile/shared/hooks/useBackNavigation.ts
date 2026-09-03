import { type Href, useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Preserves the native return stack; the fallback is only for a standalone route entry. */
export function useBackNavigation(fallback: Href): () => void {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [fallback, router]);
}
