import {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { decimalRuler } from '@/shared/constants/decimalRuler';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { useRulerLabelStyle } from '@/shared/hooks/useRuler';
import { getRulerSlotTick } from '@/shared/utils/ruler';

type Slot = {
  position: SharedValue<number>;
  slot: number;
  count: number;
  width: number;
  minTick: number;
  maxTick: number;
};

/** 仅呈现导出图块的可见部分，并保留正数下界。 */
export function useDecimalRulerTile({ position, slot, count, width, minTick, maxTick }: Slot) {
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
      Math.max(0, minTick - start.get()) * measurementRuler.tickWidth,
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
export function useDecimalRulerLabel({
  position,
  slot,
  count,
  width,
  minTick,
  maxTick,
  focusEnabled,
}: Slot & {
  focusEnabled: boolean;
}) {
  const tick = useDerivedValue(() =>
    getRulerSlotTick({ position: position.get(), slot, count, interval: decimalRuler.labelStep }),
  );

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          (width - 1) / 2 +
          (tick.get() - position.get()) * measurementRuler.tickWidth -
          decimalRuler.labelWidth / 2,
      },
    ],

    opacity: tick.get() >= minTick && tick.get() <= maxTick ? 1 : 0,
  }));

  const labelProps = useAnimatedProps(() => ({
    text: String(tick.get() / decimalRuler.ticksPerUnit),
    defaultValue: String(tick.get() / decimalRuler.ticksPerUnit),
  }));

  const focusStyle = useRulerLabelStyle({
    position,
    tick,
    focusEnabled,
    focusRadius: decimalRuler.focusRadius,
  });

  return { labelStyle, labelProps, focusStyle };
}
