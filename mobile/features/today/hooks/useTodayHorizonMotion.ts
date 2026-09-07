import { useIsFocused } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import horizon from '@/assets/today/horizon-keyframes.json';
import { horizonMotion } from '@/features/today/constants/horizonMotion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';

/** One visible entrance per mounted today root; interruptions finish without replaying. */
export function useTodayHorizonMotion() {
  const focused = useIsFocused();
  const { reduceMotion, appActive } = useMotionPreferences();
  const played = useRef(false);
  const wave = useSharedValue(horizon.frames[0]);
  const sun = useSharedValue(reduceMotion ? 1 : 0);
  const moon = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    const finish = () => {
      cancelAnimation(wave);
      cancelAnimation(sun);
      cancelAnimation(moon);
      wave.value = horizon.frames[0];
      sun.value = 1;
      moon.value = 1;
    };
    if (!focused || !appActive) {
      if (played.current) finish();
      return;
    }
    if (played.current || reduceMotion) {
      played.current = true;
      finish();
      return;
    }
    played.current = true;
    const waveEasing = Easing.bezier(...horizonMotion.waveEasing);
    wave.value = withSequence(
      withTiming(horizon.frames[1], {
        duration: horizonMotion.waveDurations[0],
        easing: waveEasing,
      }),
      withTiming(horizon.frames[2], {
        duration: horizonMotion.waveDurations[1],
        easing: waveEasing,
      }),
      withTiming(horizon.frames[0], {
        duration: horizonMotion.waveDurations[2],
        easing: waveEasing,
      }),
    );
    sun.value = 0;
    moon.value = 0;
    sun.value = withTiming(1, {
      duration: horizonMotion.sunDuration,
      easing: waveEasing,
    });
    moon.value = withDelay(
      horizonMotion.moonDelay,
      withTiming(1, { duration: horizonMotion.moonDuration, easing: waveEasing }),
    );
    return finish;
  }, [focused, appActive, reduceMotion, wave, sun, moon]);

  const nightProps = useAnimatedProps(() => {
    let d = horizon.parts[0];
    for (let index = 0; index < wave.value.length; index += 1) {
      d += `${wave.value[index]}${horizon.parts[index + 1]}`;
    }
    return { d };
  });
  const sunStyle = useAnimatedStyle(() => ({ opacity: sun.value }));
  const moonStyle = useAnimatedStyle(() => ({ opacity: moon.value }));
  return { nightProps, sunStyle, moonStyle };
}
