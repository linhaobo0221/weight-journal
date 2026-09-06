import { createContext, type PropsWithChildren, use, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const MotionContext = createContext({ reduceMotion: true, appActive: true });

/** One subscription boundary for live system accessibility and foreground changes. */
export function MotionPreferencesProvider({ children }: PropsWithChildren) {
  const initialReducedMotion = useReducedMotion();
  const [reduceMotion, setReduceMotion] = useState(initialReducedMotion);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = () => {
      const currentRevision = ++revision;
      void AccessibilityInfo.isReduceMotionEnabled()
        .then((value) => {
          if (active && currentRevision === revision) setReduceMotion(value);
        })
        .catch(() => {
          if (active && currentRevision === revision) setReduceMotion(true);
        });
    };
    const accessibility = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      revision += 1;
      setReduceMotion(value);
    });
    const appState = AppState.addEventListener('change', (value) => {
      setAppActive(value === 'active');
      if (value === 'active') refresh();
    });
    refresh();
    return () => {
      active = false;
      accessibility.remove();
      appState.remove();
    };
  }, []);

  return <MotionContext value={{ reduceMotion, appActive }}>{children}</MotionContext>;
}

export function useMotionPreferences() {
  return use(MotionContext);
}
