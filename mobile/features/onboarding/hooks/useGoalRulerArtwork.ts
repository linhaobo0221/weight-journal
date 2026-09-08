import {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { goalRuler } from '@/features/onboarding/constants/goalRuler';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { useRulerLabelStyle } from '@/features/onboarding/hooks/useRuler';
import { goalMinTick, goalTicksPerUnit } from '@/features/onboarding/model/goalWeight';
import { getRulerSlotTick } from '@/features/onboarding/model/ruler';

type Slot = {
  position: SharedValue<number>;
  slot: number;
  count: number;
  width: number;
  maxTick: number;
};

/** 仅呈现导出图块的可见部分，并保留正数下界。 */
export function useGoalRulerTile({ position, slot, count, width, maxTick }: Slot) {
  const start = useDerivedValue(() =>
    getRulerSlotTick({
      position: position.get(),
      slot,
      count,
      interval: measurementRuler.tileSteps,
    }),
  );

  const inset = useDerivedValue(() =>
    Math.min(
      measurementRuler.tileWidth,
      Math.max(0, goalMinTick - start.get()) * measurementRuler.tickWidth,
    ),
  );

  const tileStyle = useAnimatedStyle(() => ({
    width: Math.max(
      0,
      Math.min(
        measurementRuler.tileWidth,
        (maxTick - start.get()) * measurementRuler.tickWidth + 1,
      ) - inset.get(),
    ),

    transform: [
      {
        translateX:
          (width - 1) / 2 -
          measurementRuler.strokeInset +
          (start.get() - position.get()) * measurementRuler.tickWidth +
          inset.get(),
      },
    ],
  }));

  const artworkStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -inset.get() }] }));

  return { tileStyle, artworkStyle };
}

/** 标签槽位的文字、位置和聚焦同时在 UI 线程更新。 */
export function useGoalRulerLabel({
  position,
  slot,
  count,
  width,
  maxTick,
  focusEnabled,
}: Slot & {
  focusEnabled: boolean;
}) {
  const tick = useDerivedValue(() =>
    getRulerSlotTick({ position: position.get(), slot, count, interval: goalRuler.labelStep }),
  );

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          (width - 1) / 2 +
          (tick.get() - position.get()) * measurementRuler.tickWidth -
          goalRuler.labelWidth / 2,
      },
    ],

    opacity: tick.get() >= goalMinTick && tick.get() <= maxTick ? 1 : 0,
  }));

  const labelProps = useAnimatedProps(() => ({
    text: String(tick.get() / goalTicksPerUnit),
    defaultValue: String(tick.get() / goalTicksPerUnit),
  }));

  const focusStyle = useRulerLabelStyle({
    position,
    tick,
    focusEnabled,
    focusRadius: goalRuler.focusRadius,
  });

  return { labelStyle, labelProps, focusStyle };
}
