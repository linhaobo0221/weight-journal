import Animated from 'react-native-reanimated';
import { useDecimalRulerLabel } from '@/shared/hooks/useDecimalRulerArtwork';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { styles } from './DecimalRuler.styles';

/** 标签只作装饰并使用 Inter；父组件统一提供可调整的无障碍值。 */
export function DecimalRulerLabel(props: Parameters<typeof useDecimalRulerLabel>[0]) {
  const { labelStyle, labelProps, focusStyle } = useDecimalRulerLabel(props);

  return (
    <Animated.View style={[styles.labelSlot, labelStyle]}>
      <AnimatedReadout animatedProps={labelProps} style={[styles.label, focusStyle]} />
    </Animated.View>
  );
}
