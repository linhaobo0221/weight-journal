import { type SharedValue, useAnimatedProps } from 'react-native-reanimated';

type TrendPointOptions = {
  selected: SharedValue<number>;
  index: number;
  radius: number;
  selectedRadius: number;
};

/**
 * 将日期选中态直接绑定到 SVG 圆点半径，在 UI 线程即时突出选中日期。
 * 晨晚点共用同一个 selected，因此同一天两种记录一起放大；缺测点由绘图层省略。
 * 这里只改变点径，不改变 x / y 或体重，也不为点径增加时间补间。
 */
export function useTrendPoint({ selected, index, radius, selectedRadius }: TrendPointOptions) {
  return useAnimatedProps(() => ({ r: selected.value === index ? selectedRadius : radius }));
}
