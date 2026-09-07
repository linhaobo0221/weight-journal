import { type SharedValue, useAnimatedProps } from 'react-native-reanimated';

export function useTrendPoint(
  selected: SharedValue<number>,
  index: number,
  radius: number,
  selectedRadius: number,
) {
  return useAnimatedProps(() => ({ r: selected.value === index ? selectedRadius : radius }));
}
