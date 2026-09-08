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
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { clampRulerTick } from '@/features/onboarding/model/ruler';
import { colors } from '@/shared/constants/designTokens';

type Props = {
  initialValue: number;
  min: number;
  max: number;
  fractionDigits: 0 | 1;
  active: boolean;
  reduceMotion: boolean;
  onCommit: (tick: number) => void;
};

function settleRuler(
  interactionId: SharedValue<number>,
  selectedTick: SharedValue<number>,
  offset: SharedValue<number>,
  min: number,
  commitIfCurrent: (tick: number, revision: number) => void,
  animate: boolean,
) {
  'worklet';

  const revision = interactionId.get();
  const tick = selectedTick.get();
  const destination = (tick - min) * measurementRuler.tickWidth;

  if (!animate) {
    offset.set(destination);
    scheduleOnRN(commitIfCurrent, tick, revision);

    return;
  }

  offset.set(
    withTiming(
      destination,
      {
        duration: measurementRuler.snapDuration,
        easing: Easing.bezier(...measurementRuler.snapEasing),
        reduceMotion: ReduceMotion.Never,
      },
      (finished) => {
        if (finished && interactionId.get() === revision) {
          scheduleOnRN(commitIfCurrent, tick, revision);
        }
      },
    ),
  );
}

/** Motion stays on the UI thread; only gesture boundaries publish to React. */
export function useRuler({
  initialValue,
  min,
  max,
  fractionDigits,
  active,
  reduceMotion,
  onCommit,
}: Props) {
  const maxOffset = (max - min) * measurementRuler.tickWidth;

  const offset = useSharedValue(
    (clampRulerTick(initialValue, min, max) - min) * measurementRuler.tickWidth,
  );

  const startOffset = useSharedValue(0);
  // Keep a gesture value flushable even when its final RN callback is still queued.
  const hasGestureValue = useSharedValue(false);
  const interactionId = useSharedValue(0);
  const gestureId = useSharedValue(0);

  const mounted = useRef(true);

  const selectedTick = useDerivedValue(() =>
    clampRulerTick(min + offset.get() / measurementRuler.tickWidth, min, max),
  );

  // The label focus follows sub-tick movement; committed values stay integer ticks.
  const position = useDerivedValue(() => min + offset.get() / measurementRuler.tickWidth);

  // A queued UI callback must not overwrite a later drag or explicit value reset.
  const commitIfCurrent = useCallback(
    (tick: number, revision: number) => {
      if (mounted.current && interactionId.get() === revision) onCommit(tick);
    },
    [interactionId, onCommit],
  );

  const setValue = useCallback(
    (tick: number) => {
      interactionId.set(interactionId.get() + 1);
      cancelAnimation(offset);
      hasGestureValue.set(false);
      offset.set((clampRulerTick(tick, min, max) - min) * measurementRuler.tickWidth);
    },
    [interactionId, hasGestureValue, offset, min, max],
  );

  const stop = useCallback(() => {
    const tick = selectedTick.get();
    const needsCommit = hasGestureValue.get();

    setValue(tick);

    if (needsCommit) onCommit(tick);

    return tick;
  }, [hasGestureValue, onCommit, selectedTick, setValue]);

  const gesture = Gesture.Pan()
    .enabled(active)
    .maxPointers(1)
    .activeOffsetX([-measurementRuler.activationOffset, measurementRuler.activationOffset])
    .failOffsetY([-measurementRuler.verticalFailOffset, measurementRuler.verticalFailOffset])
    .onBegin(() => {
      interactionId.set(interactionId.get() + 1);
      gestureId.set(interactionId.get());
      cancelAnimation(offset);
      startOffset.set(offset.get());
    })
    .onStart(() => {
      if (gestureId.get() !== interactionId.get()) return;

      hasGestureValue.set(true);
    })
    .onUpdate((event) => {
      if (gestureId.get() !== interactionId.get()) return;

      offset.set(Math.min(maxOffset, Math.max(0, startOffset.get() - event.translationX)));
    })
    .onEnd((event, success) => {
      if (!success || gestureId.get() !== interactionId.get()) return;

      if (reduceMotion) {
        settleRuler(interactionId, selectedTick, offset, min, commitIfCurrent, false);

        return;
      }

      const revision = interactionId.get();

      const velocity = Math.max(
        -measurementRuler.maxVelocity,
        Math.min(measurementRuler.maxVelocity, -event.velocityX),
      );

      offset.set(
        withDecay(
          {
            velocity,
            deceleration: measurementRuler.deceleration,
            clamp: [0, maxOffset],
            rubberBandEffect: false,
            reduceMotion: ReduceMotion.Never,
          },
          (finished) => {
            if (finished && interactionId.get() === revision)
              settleRuler(interactionId, selectedTick, offset, min, commitIfCurrent, true);
          },
        ),
      );
    })
    .onFinalize((_event, success) => {
      if (!success && gestureId.get() === interactionId.get() && hasGestureValue.get())
        settleRuler(interactionId, selectedTick, offset, min, commitIfCurrent, false);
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
    text: (selectedTick.get() / 10 ** fractionDigits).toFixed(fractionDigits),
    defaultValue: (selectedTick.get() / 10 ** fractionDigits).toFixed(fractionDigits),
  }));

  return {
    gesture,
    position,
    selectedTick,
    focusEnabled: active && !reduceMotion,
    trackStyle,
    readoutProps,
    setValue,
    stop,
  };
}

export function useRulerLabelStyle(
  position: SharedValue<number>,
  tick: number | SharedValue<number>,
  focusEnabled: boolean,
  focusRadius: number = measurementRuler.focusRadius,
) {
  return useAnimatedStyle(() => {
    const center = position.get();
    const labelTick = typeof tick === 'number' ? tick : tick.get();
    const proximity = Math.max(0, 1 - Math.abs(center - labelTick) / focusRadius);
    const focus = proximity * proximity * (3 - 2 * proximity);

    return {
      color: focusEnabled
        ? interpolateColor(focus, [0, 1], [colors.rulerLabel, colors.rulerTick])
        : Math.round(center) === labelTick
          ? colors.rulerTick
          : colors.rulerLabel,

      // Lift the growing label into the existing viewport instead of clipping its lower edge.
      transform: [
        { translateY: focusEnabled ? -measurementRuler.focusLift * focus : 0 },
        { scale: focusEnabled ? 1 + (measurementRuler.focusScale - 1) * focus : 1 },
      ],
    };
  });
}
