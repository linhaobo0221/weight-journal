import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, useWindowDimensions } from 'react-native';

import type { HistoryView } from '@/features/history/ui/HistoryViewControl';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';

const SWIPE_ACTIVATION_DISTANCE = 12;
const SWIPE_COMPLETION_DISTANCE = 48;
const SWIPE_COMPLETION_VELOCITY = 0.25;
const SWIPE_DRAG_FACTOR = 0.24;
const HORIZONTAL_DOMINANCE_RATIO = 1.25;
const SWITCH_EXIT_DURATION_MS = 150;
const SWITCH_ENTER_DURATION_MS = 220;
const PRESS_SUPPRESSION_DURATION_MS = 160;

type SwipeDirection = 'left' | 'right';

type UseHistoryViewSwipeOptions = {
  onChange: (view: HistoryView) => void;
  value: HistoryView;
};

export function getHistoryViewAfterSwipe(
  value: HistoryView,
  horizontalDistance: number,
  horizontalVelocity: number,
): HistoryView {
  const completedByDistance = Math.abs(horizontalDistance) >= SWIPE_COMPLETION_DISTANCE;
  const completedByVelocity = Math.abs(horizontalVelocity) >= SWIPE_COMPLETION_VELOCITY;

  if (!completedByDistance && !completedByVelocity) {
    return value;
  }

  return value === 'calendar' ? 'list' : 'calendar';
}

/**
 * Gives A12 the same drag, spring-back, and exit/enter motion used by QALINK tabs.
 * The transform stays on the native driver and never updates React state per frame.
 */
export function useHistoryViewSwipe({ onChange, value }: UseHistoryViewSwipeOptions) {
  const { width: windowWidth } = useWindowDimensions();
  const reduceMotionEnabled = useReduceMotionEnabled();
  const translateX = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const isMountedRef = useRef(true);
  const isSwitchingRef = useRef(false);
  const suppressPressUntilRef = useRef(0);
  const [isSwitching, setIsSwitching] = useState(false);

  const completeSwitch = useCallback(() => {
    animationRef.current = null;
    isSwitchingRef.current = false;
    translateX.setValue(0);
    suppressPressUntilRef.current = 0;

    if (isMountedRef.current) {
      setIsSwitching(false);
    }
  }, [translateX]);

  const resetPosition = useCallback(() => {
    animationRef.current?.stop();

    if (reduceMotionEnabled) {
      animationRef.current = null;
      translateX.setValue(0);
      return;
    }

    const animation = Animated.spring(translateX, {
      damping: 22,
      isInteraction: false,
      mass: 0.9,
      stiffness: 220,
      toValue: 0,
      useNativeDriver: true,
    });

    animationRef.current = animation;
    animation.start(() => {
      if (animationRef.current === animation) {
        animationRef.current = null;
      }
    });
  }, [reduceMotionEnabled, translateX]);

  const animateSwitch = useCallback(
    (direction: SwipeDirection, switchView: () => void) => {
      if (isSwitchingRef.current) {
        return;
      }

      animationRef.current?.stop();
      suppressPressUntilRef.current = Number.POSITIVE_INFINITY;

      if (reduceMotionEnabled) {
        animationRef.current = null;
        switchView();
        translateX.setValue(0);
        suppressPressUntilRef.current = Date.now() + PRESS_SUPPRESSION_DURATION_MS;
        return;
      }

      isSwitchingRef.current = true;
      setIsSwitching(true);
      const switchWidth = Math.max(windowWidth, 1);
      const exitTo = direction === 'left' ? -switchWidth : switchWidth;
      const enterFrom = direction === 'left' ? switchWidth : -switchWidth;
      const exitAnimation = Animated.timing(translateX, {
        duration: SWITCH_EXIT_DURATION_MS,
        easing: Easing.in(Easing.cubic),
        isInteraction: false,
        toValue: exitTo,
        useNativeDriver: true,
      });

      animationRef.current = exitAnimation;
      exitAnimation.start(({ finished }) => {
        if (!finished) {
          completeSwitch();
          return;
        }

        switchView();
        translateX.setValue(enterFrom);

        const enterAnimation = Animated.timing(translateX, {
          duration: SWITCH_ENTER_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          isInteraction: false,
          toValue: 0,
          useNativeDriver: true,
        });

        animationRef.current = enterAnimation;
        enterAnimation.start(() => {
          completeSwitch();
        });
      });
    },
    [completeSwitch, reduceMotionEnabled, translateX, windowWidth],
  );

  const handleViewChange = useCallback(
    (nextView: HistoryView) => {
      if (isSwitchingRef.current) {
        return;
      }

      if (nextView === value) {
        resetPosition();
        return;
      }

      animateSwitch(nextView === 'list' ? 'left' : 'right', () => onChange(nextView));
    },
    [animateSwitch, onChange, resetPosition, value],
  );

  const isHorizontalGesture = useCallback((dx: number, dy: number) => {
    const horizontalDistance = Math.abs(dx);
    const verticalDistance = Math.abs(dy);

    return (
      !isSwitchingRef.current &&
      horizontalDistance >= SWIPE_ACTIVATION_DISTANCE &&
      horizontalDistance > verticalDistance * HORIZONTAL_DOMINANCE_RATIO
    );
  }, []);

  const panHandlers = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          isHorizontalGesture(gestureState.dx, gestureState.dy),
        onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
          isHorizontalGesture(gestureState.dx, gestureState.dy),
        onPanResponderGrant: () => {
          animationRef.current?.stop();
          animationRef.current = null;
          suppressPressUntilRef.current = Number.POSITIVE_INFINITY;
        },
        onPanResponderMove: (_event, gestureState) => {
          if (!reduceMotionEnabled && !isSwitchingRef.current) {
            translateX.setValue(gestureState.dx * SWIPE_DRAG_FACTOR);
          }
        },
        onPanResponderRelease: (_event, gestureState) => {
          const nextView = getHistoryViewAfterSwipe(value, gestureState.dx, gestureState.vx);

          if (nextView === value) {
            suppressPressUntilRef.current = Date.now() + PRESS_SUPPRESSION_DURATION_MS;
            resetPosition();
            return;
          }

          animateSwitch(gestureState.dx < 0 ? 'left' : 'right', () => onChange(nextView));
        },
        onPanResponderTerminate: () => {
          suppressPressUntilRef.current = Date.now() + PRESS_SUPPRESSION_DURATION_MS;
          resetPosition();
        },
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
      }).panHandlers,
    [
      animateSwitch,
      isHorizontalGesture,
      onChange,
      reduceMotionEnabled,
      resetPosition,
      translateX,
      value,
    ],
  );

  useEffect(() => {
    if (!reduceMotionEnabled) {
      return;
    }

    animationRef.current?.stop();
    animationRef.current = null;
    isSwitchingRef.current = false;
    translateX.setValue(0);
    setIsSwitching(false);
  }, [reduceMotionEnabled, translateX]);

  useEffect(
    () => () => {
      isMountedRef.current = false;
      animationRef.current?.stop();
    },
    [],
  );

  const shouldSuppressPress = useCallback(() => Date.now() < suppressPressUntilRef.current, []);

  return {
    handleViewChange,
    isSwitching,
    panHandlers,
    shouldSuppressPress,
    translateX,
  };
}
