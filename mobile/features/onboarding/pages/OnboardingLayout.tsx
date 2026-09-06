import { Stack } from 'expo-router/js-stack';
import { useEffect, useRef, useState } from 'react';
import { Easing, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingScreens } from '@/features/onboarding/constants/routes';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { createCardInterpolator, styles } from './OnboardingLayout.styles';

/** Public Expo JS Stack owns routes, system back and gestures; M02 replaces its visual preset. */
export default function OnboardingLayout() {
  const { reduceMotion, appActive } = useMotionPreferences();
  const [goingBack, setGoingBack] = useState(false);
  const [interrupted, setInterrupted] = useState(false);
  const transitioning = useRef(false);
  const gestureInFlight = useRef(false);
  const previousReduceMotion = useRef(reduceMotion);

  useEffect(() => {
    if (transitioning.current && (previousReduceMotion.current !== reduceMotion || !appActive)) {
      // Settle visible cards immediately when motion becomes inappropriate. The stack still owns cleanup.
      setInterrupted(true);
    }
    previousReduceMotion.current = reduceMotion;
  }, [reduceMotion, appActive]);

  const interpolateCard = createCardInterpolator({
    reduceMotion,
    appActive,
    interrupted,
    goingBack,
  });
  const transition = {
    animation: 'timing' as const,
    config: {
      duration: reduceMotion ? motion.M02.reducedDuration : motion.M02.duration,
      easing: Easing.linear,
    },
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack
        initialRouteName={onboardingScreens.welcome}
        screenOptions={{
          headerShown: false,
          cardStyle: styles.card,
          cardOverlayEnabled: false,
          cardShadowEnabled: false,
          detachPreviousScreen: false,
          gestureEnabled: Platform.OS === 'ios',
          gestureDirection: 'horizontal',
          transitionSpec: { open: transition, close: transition },
          cardStyleInterpolator: interpolateCard,
        }}
        screenListeners={{
          transitionStart: (event) => {
            transitioning.current = true;
            if (!gestureInFlight.current) setGoingBack(event.data.closing);
          },
          transitionEnd: () => {
            transitioning.current = false;
            gestureInFlight.current = false;
            setInterrupted(false);
            setGoingBack(false);
          },
          gestureStart: () => {
            gestureInFlight.current = true;
            transitioning.current = true;
            setGoingBack(true);
          },
        }}
      >
        <Stack.Screen name={onboardingScreens.welcome} />
        <Stack.Screen name={onboardingScreens.language} />
      </Stack>
    </SafeAreaView>
  );
}
