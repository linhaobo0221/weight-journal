import { useCallback, useEffect, useRef } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  interpolateColor,
  ReduceMotion,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { heightRuler } from '@/features/onboarding/constants/heightRuler';
import { clampHeight, heightRange } from '@/features/onboarding/model/height';
import { colors } from '@/shared/constants/designTokens';

type Props = {
  initialValue: number;
  active: boolean;
  reduceMotion: boolean;
  onGestureStart: (cm: number) => void;
  onCommit: (cm: number) => void;
};

const maxOffset = (heightRange.max - heightRange.min) * heightRuler.tickWidth;

/** Motion stays on the UI thread; only gesture boundaries publish to React. */
export function useHeightRuler({
  initialValue,
  active,
  reduceMotion,
  onGestureStart,
  onCommit,
}: Props) {
  const offset = useSharedValue((initialValue - heightRange.min) * heightRuler.tickWidth);
  const startOffset = useSharedValue(0);
  // Keep a gesture value flushable even when its final RN callback is still queued.
  const hasGestureValue = useSharedValue(false);
  const interactionId = useSharedValue(0);
  const gestureId = useSharedValue(0);
  const mounted = useRef(true);
  const selectedHeight = useDerivedValue(() =>
    clampHeight(heightRange.min + offset.get() / heightRuler.tickWidth),
  );
  // The label focus follows sub-tick movement; committed height stays an integer.
  const position = useDerivedValue(() => heightRange.min + offset.get() / heightRuler.tickWidth);

  // A queued UI callback must not overwrite a later drag or keyboard edit.
  const commitIfCurrent = useCallback(
    (cm: number, revision: number) => {
      if (mounted.current && interactionId.get() === revision) onCommit(cm);
    },
    [interactionId, onCommit],
  );
  const startIfCurrent = useCallback(
    (cm: number, revision: number) => {
      if (mounted.current && interactionId.get() === revision) onGestureStart(cm);
    },
    [interactionId, onGestureStart],
  );

  const setValue = useCallback(
    (cm: number) => {
      interactionId.set(interactionId.get() + 1);
      cancelAnimation(offset);
      hasGestureValue.set(false);
      offset.set((clampHeight(cm) - heightRange.min) * heightRuler.tickWidth);
    },
    [interactionId, hasGestureValue, offset],
  );

  const stop = useCallback(() => {
    const cm = selectedHeight.get();
    const needsCommit = hasGestureValue.get();
    setValue(cm);
    if (needsCommit) onCommit(cm);
    return cm;
  }, [hasGestureValue, onCommit, selectedHeight, setValue]);

  const settle = (animate: boolean) => {
    'worklet';
    const revision = interactionId.get();
    const cm = selectedHeight.get();
    const destination = (cm - heightRange.min) * heightRuler.tickWidth;
    if (!animate) {
      offset.set(destination);
      scheduleOnRN(commitIfCurrent, cm, revision);
      return;
    }
    offset.set(
      withTiming(
        destination,
        {
          duration: heightRuler.snapDuration,
          easing: Easing.bezier(...heightRuler.snapEasing),
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished && interactionId.get() === revision) {
            scheduleOnRN(commitIfCurrent, cm, revision);
          }
        },
      ),
    );
  };

  const gesture = Gesture.Pan()
    .enabled(active)
    .maxPointers(1)
    .activeOffsetX([-heightRuler.activationOffset, heightRuler.activationOffset])
    .failOffsetY([-heightRuler.verticalFailOffset, heightRuler.verticalFailOffset])
    .onBegin(() => {
      interactionId.set(interactionId.get() + 1);
      gestureId.set(interactionId.get());
      cancelAnimation(offset);
      startOffset.set(offset.get());
    })
    .onStart(() => {
      if (gestureId.get() !== interactionId.get()) return;
      hasGestureValue.set(true);
      scheduleOnRN(startIfCurrent, selectedHeight.get(), gestureId.get());
    })
    .onUpdate((event) => {
      if (gestureId.get() !== interactionId.get()) return;
      offset.set(Math.min(maxOffset, Math.max(0, startOffset.get() - event.translationX)));
    })
    .onEnd((event, success) => {
      if (!success || gestureId.get() !== interactionId.get()) return;
      if (reduceMotion) {
        settle(false);
        return;
      }
      const revision = interactionId.get();
      const velocity = Math.max(
        -heightRuler.maxVelocity,
        Math.min(heightRuler.maxVelocity, -event.velocityX),
      );
      offset.set(
        withDecay(
          {
            velocity,
            deceleration: heightRuler.deceleration,
            clamp: [0, maxOffset],
            rubberBandEffect: false,
            reduceMotion: ReduceMotion.Never,
          },
          (finished) => {
            if (finished && interactionId.get() === revision) settle(true);
          },
        ),
      );
    })
    .onFinalize((_event, success) => {
      if (!success && gestureId.get() === interactionId.get() && hasGestureValue.get())
        settle(false);
    });

  useEffect(() => {
    if (!active || reduceMotion) stop();
  }, [active, reduceMotion, stop]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      stop();
      mounted.current = false;
    };
  }, [stop]);

  const trackStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -offset.get() }] }));
  // TextInput exposes the native text prop on both iOS and Android.
  const readoutProps = useAnimatedProps(() => ({
    text: String(selectedHeight.get()),
    defaultValue: String(selectedHeight.get()),
  }));

  return {
    gesture,
    position,
    focusEnabled: active && !reduceMotion,
    trackStyle,
    readoutProps,
    setValue,
    stop,
  };
}

export function useRulerLabelStyle(
  position: SharedValue<number>,
  cm: number,
  focusEnabled: boolean,
) {
  return useAnimatedStyle(() => {
    const center = position.get();
    const proximity = Math.max(0, 1 - Math.abs(center - cm) / heightRuler.focusRadiusCm);
    const focus = proximity * proximity * (3 - 2 * proximity);
    return {
      color: focusEnabled
        ? interpolateColor(focus, [0, 1], [colors.rulerLabel, colors.action])
        : Math.round(center) === cm
          ? colors.action
          : colors.rulerLabel,
      // Lift the growing label into the existing viewport instead of clipping its lower edge.
      transform: [
        { translateY: focusEnabled ? -heightRuler.focusLift * focus : 0 },
        { scale: focusEnabled ? 1 + (heightRuler.focusScale - 1) * focus : 1 },
      ],
    };
  });
}
