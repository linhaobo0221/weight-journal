import Animated, { type SharedValue } from 'react-native-reanimated';
import { Circle } from 'react-native-svg';
import { colors } from '@/shared/constants/designTokens';
import { useTrendPoint } from '../hooks/useTrendPoint';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  x: number;
  y: number;
  index: number;
  selected: SharedValue<number>;
  color: string;
  radius: number;
  selectedRadius: number;
  strokeWidth: number;
};

/**
 * 一个已存在的体重记录点。x / y 是模型按原值算出的固定位置，
 * useTrendPoint 只绑定选中半径，让拖动反馈留在 UI 线程；颜色由所属晨晚曲线传入。
 * 同一天两时段相等时保留重合坐标，不为区分颜色而偏移测量位置。
 */
export function TrendPoint({
  x,
  y,
  index,
  selected,
  color,
  radius,
  selectedRadius,
  strokeWidth,
}: Props) {
  const props = useTrendPoint({ selected, index, radius, selectedRadius });

  return (
    <AnimatedCircle
      cx={x}
      cy={y}
      animatedProps={props}
      fill={color}
      stroke={colors.white}
      strokeWidth={strokeWidth}
    />
  );
}
