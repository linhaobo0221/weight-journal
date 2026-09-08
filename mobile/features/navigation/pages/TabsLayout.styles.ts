import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export type SceneInterpolator = NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']>;

export const styles = StyleSheet.create({ scene: { backgroundColor: colors.paper } });

/** 导航插值显式接收当前进度和逻辑像素屏宽；正常模式下整页前进 / 返回方向相反。 */
export function interpolateTabScene(
  width: number,
  { current }: Parameters<SceneInterpolator>[0],
): ReturnType<SceneInterpolator> {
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
