import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

type MeasurementReadoutStyleOptions = {
  tick: SharedValue<number>;
  fractionDigits: 0 | 1;
  fontScale: number;
  width: number;
};

/** 在 UI 线程计算等宽数字槽位，数值两侧预留相等空间。 */
export function useMeasurementReadoutStyle({
  tick,
  fractionDigits,
  fontScale,
  width,
}: MeasurementReadoutStyleOptions) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));

  return useAnimatedStyle(() => {
    const text = (tick.get() / 10 ** fractionDigits).toFixed(fractionDigits);
    const digits = text.length - fractionDigits;
    const naturalWidth = (digits * 42 + fractionDigits * 20) * scale;
    const availableWidth = Math.max(1, width - 80 * scale);

    const fit = width > 0 ? Math.min(1, availableWidth / naturalWidth) : 1;

    return { width: naturalWidth * fit, fontSize: 64 * scale * fit };
  });
}
