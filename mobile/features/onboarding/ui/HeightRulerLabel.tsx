import Animated, { type SharedValue } from 'react-native-reanimated';
import { useRulerLabelStyle } from '@/features/onboarding/hooks/useRuler';
import { getLabelPosition, styles } from './HeightRuler.styles';

type Props = { cm: number; position: SharedValue<number>; focusEnabled: boolean };

/** 装饰数字使用 Inter，由父组件提供统一的可调整无障碍值。 */
export function HeightRulerLabel({ cm, position, focusEnabled }: Props) {
  const selectedStyle = useRulerLabelStyle({ position, tick: cm, focusEnabled });

  return (
    <Animated.Text
      accessible={false}
      allowFontScaling={false}
      style={[styles.label, getLabelPosition(cm), selectedStyle]}
    >
      {cm}
    </Animated.Text>
  );
}
