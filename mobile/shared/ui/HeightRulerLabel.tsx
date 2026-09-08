import Animated, { type SharedValue } from 'react-native-reanimated';
import { useRulerLabelStyle } from '@/shared/hooks/useRuler';
import { getLabelPosition, styles } from './HeightRuler.styles';

type Props = Readonly<{
  heightCm: number;
  minCm: number;
  position: SharedValue<number>;
  focusEnabled: boolean;
}>;

/** 装饰数字使用 Inter，由父组件提供统一的可调整无障碍值。 */
export function HeightRulerLabel({ heightCm, minCm, position, focusEnabled }: Props) {
  const selectedStyle = useRulerLabelStyle({ position, tick: heightCm, focusEnabled });

  return (
    <Animated.Text
      accessible={false}
      allowFontScaling={false}
      style={[styles.label, getLabelPosition({ heightCm, minCm }), selectedStyle]}
    >
      {heightCm}
    </Animated.Text>
  );
}
