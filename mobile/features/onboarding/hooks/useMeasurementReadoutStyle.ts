import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

type MeasurementReadoutStyleOptions = Readonly<{
  tick: SharedValue<number>;
  fractionDigits: 0 | 1;
}>;

/** 在 UI 线程计算等宽数字槽位，数值两侧预留相等空间。 */
export function useMeasurementReadoutStyle({
  tick,
  fractionDigits,
}: MeasurementReadoutStyleOptions) {
  return useAnimatedStyle(() => {
    const text = (tick.get() / 10 ** fractionDigits).toFixed(fractionDigits);
    const digits = text.length - fractionDigits;
    const width = digits * 42 + fractionDigits * 20;

    return { width };
  });
}
