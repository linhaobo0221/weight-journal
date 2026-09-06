import Animated, { type SharedValue } from 'react-native-reanimated';
import { useRulerLabelStyle } from '@/features/onboarding/hooks/useHeightRuler';
import { getLabelPosition, styles } from './HeightRuler.styles';

type Props = { cm: number; position: SharedValue<number>; focusEnabled: boolean };

/** Decorative numeric ticks use Inter; the parent exposes the accessible adjustable value. */
export function HeightRulerLabel({ cm, position, focusEnabled }: Props) {
  const selectedStyle = useRulerLabelStyle(position, cm, focusEnabled);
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
