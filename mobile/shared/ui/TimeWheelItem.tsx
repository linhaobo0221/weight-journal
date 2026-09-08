import Animated from 'react-native-reanimated';
import { useTimeWheelItem } from '@/shared/hooks/useTimeWheelItem';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { getItemSize, getNumberSize, styles } from './TimeWheelItem.styles';

/** 数字槽位只作装饰，由列容器提供唯一的可调整无障碍控件。 */
export function TimeWheelItem(props: Parameters<typeof useTimeWheelItem>[0]) {
  const motion = useTimeWheelItem(props);

  const numberStyle = [styles.number, getNumberSize(props.scale), motion.numberStyle];

  return (
    <Animated.View style={[styles.slot, getItemSize(props.scale), motion.slotStyle]}>
      <AnimatedReadout
        animatedProps={motion.textProps}
        style={[numberStyle, styles.regular, motion.regularStyle]}
      />

      <AnimatedReadout
        animatedProps={motion.textProps}
        style={[numberStyle, styles.medium, motion.mediumStyle]}
      />
    </Animated.View>
  );
}
