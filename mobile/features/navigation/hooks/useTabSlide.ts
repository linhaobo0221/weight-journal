import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { useCallback, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { tabNavigationTransition } from '@/shared/constants/navigation';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { interpolateTabScene, type SceneInterpolator, styles } from '../pages/TabsLayout.styles';

/** Tab 导航持有焦点和历史；按完整屏宽滑动，样式构造留在对应的样式文件。 */
export function useTabSlide(): BottomTabNavigationOptions {
  const { width } = useWindowDimensions();
  const { reduceMotion, appActive } = useMotionPreferences();

  const immediate = reduceMotion || !appActive;

  // 此处只绑定导航 API 的回调及当前屏宽，具体插值由顶层函数完成。
  const sceneStyleInterpolator = useCallback<SceneInterpolator>(
    (props) => interpolateTabScene(width, props),
    [width],
  );

  return useMemo(
    () => ({
      headerShown: false,
      sceneStyle: styles.scene,
      animation: immediate ? 'none' : tabNavigationTransition.animation,

      sceneStyleInterpolator,
    }),
    [immediate, sceneStyleInterpolator],
  );
}
