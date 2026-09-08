import {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { timeWheel } from '@/features/onboarding/constants/timeWheel';
import { formatTimePart, wrapTimeValue } from '@/features/onboarding/model/reminderTime';
import { getRulerSlotTick } from '@/features/onboarding/model/ruler';
import { colors } from '@/shared/constants/designTokens';

type Props = {
  position: SharedValue<number>;
  count: number;
  slot: number;
  scale: number;
  reduceMotion: boolean;
};

/** Fixed slots carry text, translation and focus together; no per-frame React rendering. */
export function useTimeWheelItem({ position, count, slot, scale, reduceMotion }: Props) {
  const tick = useDerivedValue(() =>
    getRulerSlotTick(position.get(), slot, timeWheel.slotCount, 1),
  );

  const distance = useDerivedValue(() => Math.abs(tick.get() - position.get()));

  const focus = useDerivedValue(() => {
    if (reduceMotion) return tick.get() === Math.round(position.get()) ? 1 : 0;

    const proximity = Math.max(0, 1 - distance.get());

    return proximity * proximity * (3 - 2 * proximity);
  });

  const textProps = useAnimatedProps(() => {
    const text = formatTimePart(wrapTimeValue(tick.get(), count));

    return { text, defaultValue: text };
  });

  const slotStyle = useAnimatedStyle(() => ({
    opacity: interpolate(distance.get(), [0, 1, 2, 2.5], [1, 1, 0.5, 0], 'clamp'),

    transform: [
      {
        translateY:
          (timeWheel.visibleRows * timeWheel.rowHeight * scale) / 2 -
          (timeWheel.itemHeight * scale) / 2 +
          (tick.get() - position.get()) * timeWheel.rowHeight * scale,
      },
    ],
  }));

  const numberStyle = useAnimatedStyle(() => ({
    color: interpolateColor(focus.get(), [0, 1], [colors.muted, colors.ink]),

    transform: [
      {
        scale: reduceMotion
          ? 1
          : timeWheel.inactiveScale + (1 - timeWheel.inactiveScale) * focus.get(),
      },
    ],
  }));

  // Blend real font weights instead of synthesizing a changing font weight mid-gesture.
  const regularStyle = useAnimatedStyle(() => ({ opacity: 1 - focus.get() }));
  const mediumStyle = useAnimatedStyle(() => ({ opacity: focus.get() }));

  return { textProps, slotStyle, numberStyle, regularStyle, mediumStyle };
}
