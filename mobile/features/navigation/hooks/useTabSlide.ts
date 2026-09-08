import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { useCallback, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { tabNavigationTransition } from '@/shared/constants/navigation';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { styles } from '../pages/TabsLayout.styles';

type SceneInterpolator = NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']>;

/** 导航动画的插值计算显式接收当前进度和屏宽，不捕获 Hook 内部变量。 */
function interpolateTabScene(width: number, { current }: Parameters<SceneInterpolator>[0]) {
  return {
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
  };
}

/** The Tab navigator owns focus/history; its native-driven scenes slide by the full viewport. */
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
