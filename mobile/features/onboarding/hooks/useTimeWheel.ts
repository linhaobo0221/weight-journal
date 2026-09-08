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
import { timeWheel } from '@/features/onboarding/constants/timeWheel';
import { wrapTimeValue } from '@/features/onboarding/model/reminderTime';

type Props = {
  initialValue: number;
  count: 24 | 60;
  rowHeight: number;
  active: boolean;
  reduceMotion: boolean;
  scrollGesture: ReturnType<typeof Gesture.Native>;
};

function finishTimeWheel(
  version: number,
  revision: SharedValue<number>,
  destination: number,
  count: number,
  position: SharedValue<number>,
  publish: (next: number, version: number) => void,
) {
  'worklet';

  if (version !== revision.get()) return;

  const next = wrapTimeValue(destination, count);

  // Rebase only after settling. Visible slots repeat identically across the seam.
  position.set(next);
  scheduleOnRN(publish, next, version);
}

function settleTimeWheel(
  revision: SharedValue<number>,
  position: SharedValue<number>,
  count: number,
  publish: (next: number, version: number) => void,
  animate: boolean,
) {
  'worklet';

  const version = revision.get();
  const destination = Math.round(position.get());

  if (!animate) {
    finishTimeWheel(version, revision, destination, count, position, publish);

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
        if (finished) finishTimeWheel(version, revision, destination, count, position, publish);
      },
    ),
  );
}

/** Each column owns a transient, cyclic selection. It never publishes to the wizard draft. */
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
      if (mounted.current && version === revision.get()) setValue(next);
    },
    [revision],
  );

  // A small synchronous UI operation lets the page freeze and read both columns together.
  const stopOnUI = useCallback(() => {
    'worklet';
    revision.set(revision.get() + 1);
    cancelAnimation(position);

    const next = wrapTimeValue(position.get(), count);

    position.set(next);

    return next;
  }, [count, position, revision]);

  const adjust = useCallback(
    (direction: 1 | -1) => {
      if (!active) return;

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

      // Preserve the fractional position when catching an in-flight wheel.
      const current = position.get();

      position.set(current - Math.floor(current / count) * count);
      start.set(position.get());
    })
    .onUpdate((event) => {
      if (gestureRevision.get() !== revision.get()) return;

      position.set(start.get() - event.translationY / rowHeight);
    })
    .onEnd((event, success) => {
      if (!success || gestureRevision.get() !== revision.get()) return;

      if (reduceMotion) {
        settleTimeWheel(revision, position, count, publish, false);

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
            if (finished && version === revision.get())
              settleTimeWheel(revision, position, count, publish, true);
          },
        ),
      );
    })
    .onFinalize((_event, success) => {
      if (!success && gestureRevision.get() === revision.get())
        settleTimeWheel(revision, position, count, publish, false);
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

  return { gesture, position, selected, value, count, adjust, stopOnUI };
}
