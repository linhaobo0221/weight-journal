import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

type Input = { readonly text: SharedValue<string>; readonly fontScale: number };

/** 宽度跟随 UI 线程的数字位数，保留原字号；极长数值由水平视窗承载。 */
export function useGoalReadoutStyle({ text, fontScale }: Input) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));

  return useAnimatedStyle(() => {
    const value = text.get();
    const hasDecimal = value.includes('.');
    const digitCount = Math.max(3, value.length - Number(hasDecimal));
    // 未设置也保留两位整数加一位小数的读数区域，单位不因清除而跳到左侧。
    const width = digitCount * 42 + 20;

    return {
      width: width * scale,
      fontSize: 64 * scale,
    };
  });
}
