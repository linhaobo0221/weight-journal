import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, Text } from 'react-native';

import BackspaceIcon from '@/assets/icons/backspace.svg';

import { styles } from './NumericKey.styles';

const ANDROID_RIPPLE = { color: 'rgba(115, 106, 97, 0.14)' };
const PRESSED_OPACITY = 0.78;
const PRESSED_SCALE = 0.95;

type NumericKeyProps = {
  accessibilityLabel: string;
  label: string;
  onPress: () => void;
  reduceMotionEnabled: boolean;
  testID: string;
  variant?: 'default' | 'backspace';
};

export function NumericKey({
  accessibilityLabel,
  label,
  onPress,
  reduceMotionEnabled,
  testID,
  variant = 'default',
}: NumericKeyProps) {
  const pressProgress = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<ReturnType<typeof Animated.timing> | null>(null);
  const animatedStyle = useMemo(
    () => ({
      opacity: pressProgress.interpolate({
        extrapolate: 'clamp',
        inputRange: [0, 1],
        outputRange: [1, PRESSED_OPACITY],
      }),
      transform: [
        {
          scale: pressProgress.interpolate({
            extrapolate: 'clamp',
            inputRange: [0, 1],
            outputRange: [1, PRESSED_SCALE],
          }),
        },
      ],
    }),
    [pressProgress],
  );

  const animatePress = useCallback(
    (pressed: boolean) => {
      animationRef.current?.stop();

      if (reduceMotionEnabled) {
        pressProgress.setValue(pressed ? 1 : 0);
        animationRef.current = null;
        return;
      }

      const animation = pressed
        ? Animated.timing(pressProgress, {
            duration: 70,
            easing: Easing.out(Easing.quad),
            isInteraction: false,
            toValue: 1,
            useNativeDriver: true,
          })
        : Animated.spring(pressProgress, {
            damping: 20,
            isInteraction: false,
            mass: 0.55,
            overshootClamping: true,
            stiffness: 360,
            toValue: 0,
            useNativeDriver: true,
          });

      animationRef.current = animation;
      animation.start(({ finished }) => {
        if (finished && animationRef.current === animation) {
          animationRef.current = null;
        }
      });
    },
    [pressProgress, reduceMotionEnabled],
  );

  useEffect(
    () => () => {
      animationRef.current?.stop();
    },
    [],
  );

  const backspace = variant === 'backspace';

  return (
    <Animated.View style={[styles.animatedContainer, animatedStyle]}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        android_ripple={ANDROID_RIPPLE}
        onPress={onPress}
        onPressIn={() => animatePress(true)}
        onPressOut={() => animatePress(false)}
        style={[styles.button, backspace && styles.backspaceButton]}
        testID={testID}
      >
        {backspace ? (
          <BackspaceIcon accessible={false} height={14} width={22} />
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
