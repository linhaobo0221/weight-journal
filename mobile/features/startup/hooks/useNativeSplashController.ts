import { usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';

/** Hides the native splash only after the resolved startup route has committed. */
export function useNativeSplashController(isAppReady: boolean) {
  const pathname = usePathname();
  const hasHiddenSplash = useRef(false);

  useEffect(() => {
    if (!isAppReady || pathname === '/' || hasHiddenSplash.current) {
      return;
    }

    const frameId = requestAnimationFrame(() => {
      void SplashScreen.hideAsync().then(
        () => {
          hasHiddenSplash.current = true;
        },
        () => {
          // The native layer may already have hidden the splash during a development reload.
          hasHiddenSplash.current = true;
        },
      );
    });

    return () => cancelAnimationFrame(frameId);
  }, [isAppReady, pathname]);
}
