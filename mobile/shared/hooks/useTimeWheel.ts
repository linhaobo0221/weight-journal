import { useCallback, useEffect, useRef, useState } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  type SharedValue,
  useDerivedValue,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import { timeWheel } from '@/shared/constants/timeWheel';
import { wrapTimeValue } from '@/shared/utils/timeWheel';

type SettleTimeWheelOptions = {
  revision: SharedValue<number>;
  position: SharedValue<number>;
  count: number;
  publish: (next: number, version: number) => void;
  animate: boolean;
};

type FinishTimeWheelOptions = {
  version: number;
  revision: SharedValue<number>;
  destination: number;
  count: number;
  position: SharedValue<number>;
  publish: (next: number, version: number) => void;
};

type Props = {
  initialValue: number;
  count: 24 | 60;
  rowHeight: number;
  active: boolean;
  reduceMotion: boolean;
  scrollGesture: ReturnType<typeof Gesture.Native>;
};

function finishTimeWheel({
  version,
  revision,
  destination,
  count,
  position,
  publish,
}: FinishTimeWheelOptions): void {
  'worklet';

  if (version !== revision.get()) {
    return;
  }

  const next = wrapTimeValue(destination, count);

  // 吸附结束后才归一化循环位置，首尾接缝的可见槽位保持一致。
  position.set(next);
  scheduleOnRN(publish, next, version);
}

function settleTimeWheel({
  revision,
  position,
  count,
  publish,
  animate,
}: SettleTimeWheelOptions): void {
  'worklet';

  const version = revision.get();
  const destination = Math.round(position.get());

  if (!animate) {
    finishTimeWheel({ version, revision, destination, count, position, publish });

    return;
  }

  position.set(
    withTiming(
      destination,
      {
        duration: timeWheel.snapDuration,
        easing: Easing.bezier(...timeWheel.snapEasing),
        reduceMotion: ReduceMotion.Never,
      },
      (finished) => {
        if (finished) {
          finishTimeWheel({ version, revision, destination, count, position, publish });
        }
      },
    ),
  );
}

/** 每列只持有临时循环选择，提交边界由调用方决定。 */
export function useTimeWheel({
  initialValue,
  count,
  rowHeight,
  active,
  reduceMotion,
  scrollGesture,
}: Props) {
  const position = useSharedValue(initialValue);
  const start = useSharedValue(initialValue);
  const revision = useSharedValue(0);
  const gestureRevision = useSharedValue(0);

  const mounted = useRef(true);

  const [value, setValue] = useState(initialValue);

  const selected = useDerivedValue(() => wrapTimeValue(position.get(), count));

  const publish = useCallback(
    (next: number, version: number) => {
      if (mounted.current && version === revision.get()) {
        setValue(next);
      }
    },
    [revision],
  );

  // 用一次小型同步 UI 操作同时冻结并读取两列，避免读到不同时间的值。
  const stopOnUI = useCallback(() => {
    'worklet';
    revision.set(revision.get() + 1);
    cancelAnimation(position);

    const next = wrapTimeValue(position.get(), count);

    position.set(next);

    return next;
  }, [count, position, revision]);

  const resetOnUI = useCallback(
    (nextValue: number) => {
      'worklet';
      stopOnUI();

      const next = wrapTimeValue(nextValue, count);

      position.set(next);
      scheduleOnRN(publish, next, revision.get());
    },
    [stopOnUI, count, position, publish, revision],
  );

  const adjust = useCallback(
    (direction: 1 | -1) => {
      if (!active) {
        return;
      }

      scheduleOnUI(() => {
        'worklet';

        const next = wrapTimeValue(stopOnUI() + direction, count);

        position.set(next);
        scheduleOnRN(publish, next, revision.get());
      });
    },
    [active, stopOnUI, count, position, publish, revision],
  );

  const gesture = Gesture.Pan()
    .enabled(active)
    .maxPointers(1)
    .activeOffsetY([-timeWheel.activationOffset, timeWheel.activationOffset])
    .failOffsetX([-timeWheel.horizontalFailOffset, timeWheel.horizontalFailOffset])
    .blocksExternalGesture(scrollGesture)
    .onBegin(() => {
      revision.set(revision.get() + 1);
      gestureRevision.set(revision.get());
      cancelAnimation(position);

      // 接住仍在滚动的滚轮时保留小数位置，避免突然跳到整数格。
      const current = position.get();

      position.set(current - Math.floor(current / count) * count);
      start.set(position.get());
    })
    .onUpdate((event) => {
      if (gestureRevision.get() !== revision.get()) {
        return;
      }

      position.set(start.get() - event.translationY / rowHeight);
    })
    .onEnd((event, success) => {
      if (!success || gestureRevision.get() !== revision.get()) {
        return;
      }

      if (reduceMotion) {
        settleTimeWheel({ revision, position, count, publish, animate: false });

        return;
      }

      const version = revision.get();

      const velocity = Math.max(
        -timeWheel.maxVelocity,
        Math.min(timeWheel.maxVelocity, -event.velocityY),
      );

      position.set(
        withDecay(
          {
            velocity,
            velocityFactor: 1 / rowHeight,
            deceleration: timeWheel.deceleration,
            reduceMotion: ReduceMotion.Never,
          },
          (finished) => {
            if (finished && version === revision.get()) {
              settleTimeWheel({ revision, position, count, publish, animate: true });
            }
          },
        ),
      );
    })
    .onFinalize((_event, success) => {
      if (!success && gestureRevision.get() === revision.get()) {
        settleTimeWheel({ revision, position, count, publish, animate: false });
      }
    });

  useEffect(() => {
    if (!active || reduceMotion) {
      scheduleOnUI(() => {
        'worklet';

        const next = stopOnUI();

        scheduleOnRN(publish, next, revision.get());
      });
    }
  }, [active, reduceMotion, publish, revision, stopOnUI]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      scheduleOnUI(stopOnUI);
    };
  }, [stopOnUI]);

  return {
    gesture,
    position,
    selected,
    value,
    count,
    disabled: !active,
    adjust,
    stopOnUI,
    resetOnUI,
  };
}
