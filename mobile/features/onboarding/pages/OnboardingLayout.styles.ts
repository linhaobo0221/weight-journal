import type { Stack } from 'expo-router/js-stack';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { createOnboardingTransitionRanges } from '@/features/onboarding/model/onboardingTransition';

import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  card: { backgroundColor: 'transparent' },
});

type StackOptions = Exclude<
  NonNullable<ComponentProps<typeof Stack>['screenOptions']>,
  (...args: never[]) => unknown
>;
type Interpolator = NonNullable<StackOptions['cardStyleInterpolator']>;

const ranges = {
  forward: {
    current: createOnboardingTransitionRanges({ previous: false, back: false }),
    previous: createOnboardingTransitionRanges({ previous: true, back: false }),
  },
  back: {
    current: createOnboardingTransitionRanges({ previous: false, back: true }),
    previous: createOnboardingTransitionRanges({ previous: true, back: true }),
  },
};

export function createCardInterpolator({
  reduceMotion,
  appActive,
  interrupted,
  goingBack,
}: {
  reduceMotion: boolean;
  appActive: boolean;
  interrupted: boolean;
  goingBack: boolean;
}): Interpolator {
  return ({ current, next }) => {
    if (interrupted || !appActive) {
      return {
        cardStyle: {
          opacity: next ? (goingBack ? 1 : 0) : goingBack ? 0 : 1,
          transform: [{ translateX: 0 }],
        },
      };
    }
    const progress = next?.progress ?? current.progress;
    if (reduceMotion) {
      return {
        cardStyle: {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: next ? [1, 0] : [0, 1],
            extrapolate: 'clamp',
          }),
          transform: [{ translateX: 0 }],
        },
      };
    }
    const values = ranges[goingBack ? 'back' : 'forward'][next ? 'previous' : 'current'];
    return {
      cardStyle: {
        opacity: progress.interpolate({
          inputRange: values.inputRange,
          outputRange: values.opacity,
          extrapolate: 'clamp',
        }),
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: values.inputRange,
              outputRange: values.translateX,
              extrapolate: 'clamp',
            }),
          },
        ],
      },
    };
  };
}
