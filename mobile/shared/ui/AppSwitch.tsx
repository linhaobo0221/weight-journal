import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';

import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

import { styles } from './AppSwitch.styles';

const THUMB_TRAVEL_DISTANCE = 20;

type AppSwitchProps = {
  accessibilityLabel: string;
  disabled?: boolean;
  onValueChange: (value: boolean) => void;
  value: boolean;
  testID?: string;
};

export function AppSwitch({
  accessibilityLabel,
  disabled = false,
  onValueChange,
  value,
  testID,
}: AppSwitchProps) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const reduceMotionEnabled = useReduceMotionEnabled();

  useEffect(() => {
    const toValue = value ? 1 : 0;

    if (reduceMotionEnabled) {
      progress.stopAnimation();
      progress.setValue(toValue);
      return;
    }

    const animation =
      Platform.OS === 'ios'
        ? Animated.spring(progress, {
            damping: 30,
            mass: 1,
            stiffness: 420,
            toValue,
            useNativeDriver: true,
          })
        : Animated.timing(progress, {
            duration: 180,
            easing: Easing.out(Easing.cubic),
            toValue,
            useNativeDriver: true,
          });

    animation.start();

    return () => animation.stop();
  }, [progress, reduceMotionEnabled, value]);

  const animatedProgress = progress.interpolate({
    extrapolate: 'clamp',
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const thumbTranslateX = progress.interpolate({
    extrapolate: 'clamp',
    inputRange: [0, 1],
    outputRange: [0, THUMB_TRAVEL_DISTANCE],
  });

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={styles.hitArea}
      testID={testID}
    >
      <View style={styles.track}>
        <View style={styles.inactiveTrack} />
        <Animated.View style={[styles.activeTrack, { opacity: animatedProgress }]} />
        <Animated.View style={[styles.thumb, { transform: [{ translateX: thumbTranslateX }] }]} />
      </View>
    </Pressable>
  );
}
