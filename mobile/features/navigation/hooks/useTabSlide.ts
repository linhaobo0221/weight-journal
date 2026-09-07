import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { tabNavigationTransition } from '@/shared/constants/navigation';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from '../pages/TabsLayout.styles';

/** The Tab navigator owns focus/history; its native-driven scenes slide by the full viewport. */
export function useTabSlide(): BottomTabNavigationOptions {
  const { width } = useWindowDimensions();
  const { reduceMotion, appActive } = useMotionPreferences();
  const immediate = reduceMotion || !appActive;
  return useMemo(
    () => ({
      headerShown: false,
      sceneStyle: styles.scene,
      animation: immediate ? 'none' : tabNavigationTransition.animation,
      sceneStyleInterpolator: ({ current }) => ({
        sceneStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [-width, 0, width],
              }),
            },
          ],
        },
      }),
    }),
    [width, immediate],
  );
}
