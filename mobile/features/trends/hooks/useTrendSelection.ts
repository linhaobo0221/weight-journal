import { useCallback, useLayoutEffect, useRef } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedProps, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { chartGeometry } from '../model/trendChart';

type Props = {
  index: number;
  count: number;
  width: number;
  geometry: ReturnType<typeof chartGeometry>;
  enabled: boolean;
  onSelect: (index: number) => void;
  scope: string;
};

/** UI-thread hit testing publishes to React only when the snapped calendar date changes. */
export function useTrendSelection({
  index,
  count,
  width,
  geometry,
  enabled,
  onSelect,
  scope,
}: Props) {
  const selected = useSharedValue(index);
  const dragging = useSharedValue(false);
  const generation = useSharedValue(0);
  const session = useRef({ scope, enabled, generation: 0 });
  const { left, right, bandWidth } = geometry;
  useLayoutEffect(() => {
    session.current = { scope, enabled, generation: session.current.generation + 1 };
    generation.value = session.current.generation;
    return () => {
      session.current.generation += 1;
    };
  }, [scope, enabled, generation]);
  const publish = useCallback(
    (next: number, version: number) => {
      if (session.current.enabled && version === session.current.generation) onSelect(next);
    },
    [onSelect],
  );
  useLayoutEffect(() => {
    if (!enabled) dragging.value = false;
    if (!dragging.value) selected.value = index;
  }, [index, enabled, dragging, selected]);
  const choose = (x: number) => {
    'worklet';
    const next = Math.max(
      0,
      Math.min(count - 1, Math.round(((x - left) / (right - left)) * (count - 1))),
    );
    if (next !== selected.value) {
      selected.value = next;
      scheduleOnRN(publish, next, generation.value);
    }
  };
  const pan = Gesture.Pan()
    .enabled(enabled)
    .activeOffsetX([-4, 4])
    .failOffsetY([-10, 10])
    .onStart((event) => {
      dragging.value = true;
      choose(event.x);
    })
    .onUpdate((event) => choose(event.x))
    .onFinalize(() => {
      dragging.value = false;
    });
  const tap = Gesture.Tap()
    .enabled(enabled)
    .onEnd((event, success) => {
      if (success) choose(event.x);
    });
  const bandProps = useAnimatedProps(() => {
    const x = left + (selected.value * (right - left)) / (count - 1);
    return {
      x: Math.max(left - bandWidth / 2, Math.min(width - 2 - bandWidth, x - bandWidth / 2)),
    };
  });
  return { selected, bandProps, gesture: Gesture.Race(pan, tap) };
}
