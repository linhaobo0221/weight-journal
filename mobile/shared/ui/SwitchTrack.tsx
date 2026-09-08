import Animated from 'react-native-reanimated';
import type { useToggleMotion } from '@/shared/hooks/useToggleMotion';
import { styles } from './SwitchTrack.styles';

type Props = Pick<ReturnType<typeof useToggleMotion>, 'trackStyle' | 'thumbStyle'>;

/** 点击区域和 switch 语义由外层控件负责，共用轨道只呈现原始几何与连续动效。 */
export function SwitchTrack({ trackStyle, thumbStyle }: Props) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.track, trackStyle]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[styles.thumb, thumbStyle]} />
    </Animated.View>
  );
}
