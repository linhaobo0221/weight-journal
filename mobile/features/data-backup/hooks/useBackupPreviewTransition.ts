import { useLayoutEffect, useRef } from 'react';
import { Animated, Easing, useWindowDimensions } from 'react-native';

import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

const PREVIEW_ENTER_DURATION_MS = 220;

/** Slides the generated backup preview in from the trailing edge without driving React per frame. */
export function useBackupPreviewTransition(hasPreview: boolean) {
  const { width: windowWidth } = useWindowDimensions();
  const reduceMotionEnabled = useReduceMotionEnabled();
  const translateX = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const hadPreviewRef = useRef(hasPreview);

  useLayoutEffect(() => {
    animationRef.current?.stop();
    animationRef.current = null;

    if (!hasPreview) {
      translateX.setValue(0);
      hadPreviewRef.current = false;
      return;
    }

    if (hadPreviewRef.current || reduceMotionEnabled) {
      translateX.setValue(0);
      hadPreviewRef.current = true;
      return;
    }

    hadPreviewRef.current = true;
    translateX.setValue(Math.max(windowWidth, 1));

    const animation = Animated.timing(translateX, {
      duration: PREVIEW_ENTER_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      isInteraction: false,
      toValue: 0,
      useNativeDriver: true,
    });

    animationRef.current = animation;
    animation.start(() => {
      if (animationRef.current === animation) {
        animationRef.current = null;
      }
    });

    return () => {
      animation.stop();
    };
  }, [hasPreview, reduceMotionEnabled, translateX, windowWidth]);

  return {
    transform: [{ translateX }],
  };
}
