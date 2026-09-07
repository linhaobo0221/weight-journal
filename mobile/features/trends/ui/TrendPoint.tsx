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
  const props = useTrendPoint(selected, index, radius, selectedRadius);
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
