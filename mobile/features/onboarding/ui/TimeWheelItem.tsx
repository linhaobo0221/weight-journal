import { TextInput } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTimeWheelItem } from '@/features/onboarding/hooks/useTimeWheelItem';
import { getItemSize, getNumberSize, styles } from './TimeWheelItem.styles';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** 数字槽位只作装饰，由列容器提供唯一的可调整无障碍控件。 */
export function TimeWheelItem(props: Parameters<typeof useTimeWheelItem>[0]) {
  const motion = useTimeWheelItem(props);

  const readoutProps = {
    animatedProps: motion.textProps,
    editable: false,
    focusable: false,
    showSoftInputOnFocus: false,
    contextMenuHidden: true,
    caretHidden: true,
    accessible: false,
    allowFontScaling: false,
    pointerEvents: 'none' as const,
    underlineColorAndroid: 'transparent',
  };

  const numberStyle = [styles.number, getNumberSize(props.scale), motion.numberStyle];

  return (
    <Animated.View style={[styles.slot, getItemSize(props.scale), motion.slotStyle]}>
      <AnimatedTextInput
        {...readoutProps}
        style={[numberStyle, styles.regular, motion.regularStyle]}
      />

      <AnimatedTextInput
        {...readoutProps}
        style={[numberStyle, styles.medium, motion.mediumStyle]}
      />
    </Animated.View>
  );
}
