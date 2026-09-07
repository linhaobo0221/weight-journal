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

/** Render only the visible portion of an exported tile, including the positive lower boundary. */
export function useGoalRulerTile({ position, slot, count, width, maxTick }: Slot) {
  const start = useDerivedValue(() =>
    getRulerSlotTick(position.get(), slot, count, measurementRuler.tileSteps),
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

/** Label slots update text, position and focus together on the UI thread. */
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
    getRulerSlotTick(position.get(), slot, count, goalRuler.labelStep),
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
  const focusStyle = useRulerLabelStyle(position, tick, focusEnabled, goalRuler.focusRadius);
  return { labelStyle, labelProps, focusStyle };
}

/** Fit a changing digit count without React updates during a drag or clipped unit conversions. */
export function useGoalReadoutStyle(tick: SharedValue<number>, fontScale: number, width: number) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));
  return useAnimatedStyle(() => {
    const length = (tick.get() / goalTicksPerUnit).toFixed(1).length;
    const naturalWidth = (154 + Math.max(0, length - 4) * 40) * scale;
    const availableWidth = Math.max(1, width - 65 * scale);
    const fit = width > 0 ? Math.min(1, availableWidth / naturalWidth) : 1;
    return {
      width: naturalWidth * fit,
      height: 90 * scale,
      fontSize: 64 * scale * fit,
      lineHeight: 90 * scale,
    };
  });
}
