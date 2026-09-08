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
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { clampRulerTick } from '@/shared/utils/ruler';

type RulerLabelStyleOptions = {
  position: SharedValue<number>;
  tick: number | SharedValue<number>;
  focusEnabled: boolean;
  focusRadius?: number;
};

type SettleRulerOptions = {
  interactionId: SharedValue<number>;
  selectedTick: SharedValue<number>;
  offset: SharedValue<number>;
  min: number;
  commitIfCurrent: (tick: number, revision: number) => void;
  animate: boolean;
};

type Props = {
  initialValue: number;
  min: number;
  max: number;
  fractionDigits: 0 | 1;
  active: boolean;
  reduceMotion: boolean;
  unselected?: boolean;
  onCommit: (tick: number) => void;
};

function settleRuler({
  interactionId,
  selectedTick,
  offset,
  min,
  commitIfCurrent,
  animate,
}: SettleRulerOptions): void {
  'worklet';

  const revision = interactionId.get();
  const tick = selectedTick.get();
  const destinationOffset = (tick - min) * measurementRuler.tickWidth;

  if (!animate) {
    offset.set(destinationOffset);
    scheduleOnRN(commitIfCurrent, tick, revision);

    return;
  }

  offset.set(
    withTiming(
      destinationOffset,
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

/** 连续动画留在 UI 线程，仅在手势边界向 React 发布最终选择。 */
export function useRuler({
  initialValue,
  min,
  max,
  fractionDigits,
  active,
  reduceMotion,
  unselected = false,
  onCommit,
}: Props) {
  const maxOffset = (max - min) * measurementRuler.tickWidth;

  const offset = useSharedValue(
    (clampRulerTick({ tick: initialValue, min, max }) - min) * measurementRuler.tickWidth,
  );

  const startOffset = useSharedValue(0);
  // 即使最终 RN 回调尚在队列中，仍能同步取得待提交的手势值。
  const hasGestureValue = useSharedValue(false);
  const interactionId = useSharedValue(0);
  const gestureId = useSharedValue(0);

  const mounted = useRef(true);

  const selectedTick = useDerivedValue(() =>
    clampRulerTick({ tick: min + offset.get() / measurementRuler.tickWidth, min, max }),
  );

  // 标签聚焦跟随格内连续位移，提交值仍为整数刻度。
  const position = useDerivedValue(() => min + offset.get() / measurementRuler.tickWidth);

  // 排队中的 UI 回调不能覆盖后续拖动或明确重置的值。
  const commitIfCurrent = useCallback(
    (tick: number, revision: number) => {
      if (mounted.current && interactionId.get() === revision) {
        onCommit(tick);
      }
    },
    [interactionId, onCommit],
  );

  const setValue = useCallback(
    (tick: number) => {
      interactionId.set(interactionId.get() + 1);
      cancelAnimation(offset);
      hasGestureValue.set(false);
      offset.set((clampRulerTick({ tick, min, max }) - min) * measurementRuler.tickWidth);
    },
    [interactionId, hasGestureValue, offset, min, max],
  );

  const stop = useCallback(() => {
    const tick = selectedTick.get();
    const needsCommit = hasGestureValue.get();

    setValue(tick);

    if (needsCommit) {
      onCommit(tick);
    }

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
      if (gestureId.get() !== interactionId.get()) {
        return;
      }

      hasGestureValue.set(true);
    })
    .onUpdate((event) => {
      if (gestureId.get() !== interactionId.get()) {
        return;
      }

      offset.set(Math.min(maxOffset, Math.max(0, startOffset.get() - event.translationX)));
    })
    .onEnd((event, success) => {
      if (!success || gestureId.get() !== interactionId.get()) {
        return;
      }

      if (reduceMotion) {
        settleRuler({ interactionId, selectedTick, offset, min, commitIfCurrent, animate: false });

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
            if (finished && interactionId.get() === revision) {
              settleRuler({
                interactionId,
                selectedTick,
                offset,
                min,
                commitIfCurrent,
                animate: true,
              });
            }
          },
        ),
      );
    })
    .onFinalize((_event, success) => {
      if (!success && gestureId.get() === interactionId.get() && hasGestureValue.get()) {
        settleRuler({ interactionId, selectedTick, offset, min, commitIfCurrent, animate: false });
      }
    });

  useEffect(() => {
    if (!active || reduceMotion) {
      stop();
    }
  }, [active, reduceMotion, stop]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      stop();
      mounted.current = false;
    };
  }, [stop]);

  const trackStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -offset.get() }] }));

  // 未选择的预览位置不冒充已填写；手势开始后立即显示 UI 线程上的实际选择。
  const readoutText = useDerivedValue(() =>
    unselected && !hasGestureValue.get()
      ? '—'
      : (selectedTick.get() / 10 ** fractionDigits).toFixed(fractionDigits),
  );

  // 滑尺只读原生文本通过 text 属性同步，两端都支持该属性。
  const readoutProps = useAnimatedProps(() => ({
    text: readoutText.get(),
    defaultValue: readoutText.get(),
  }));

  // 禁用手势只停止位移，保留静态聚焦外观，避免保存和返回前数字突然缩小。
  return {
    gesture,
    position,
    selectedTick,
    focusEnabled: !reduceMotion,
    trackStyle,
    readoutProps,
    readoutText,
    setValue,
    stop,
  };
}

export function useRulerLabelStyle({
  position,
  tick,
  focusEnabled,
  focusRadius = measurementRuler.focusRadius,
}: RulerLabelStyleOptions) {
  return useAnimatedStyle(() => {
    const center = position.get();
    const labelTick = typeof tick === 'number' ? tick : tick.get();
    const proximity = Math.max(0, 1 - Math.abs(center - labelTick) / focusRadius);
    const focus = proximity * proximity * (3 - 2 * proximity);

    const staticColor = Math.round(center) === labelTick ? colors.rulerTick : colors.rulerLabel;

    return {
      color: focusEnabled
        ? interpolateColor(focus, [0, 1], [colors.rulerLabel, colors.rulerTick])
        : staticColor,

      // 放大时向上移动标签，保持在现有视窗内，避免底部被裁切。
      transform: [
        { translateY: focusEnabled ? -measurementRuler.focusLift * focus : 0 },
        { scale: focusEnabled ? 1 + (measurementRuler.focusScale - 1) * focus : 1 },
      ],
    };
  });
}
