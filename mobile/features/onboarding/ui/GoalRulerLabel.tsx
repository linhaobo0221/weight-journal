import { TextInput } from 'react-native';
import Animated from 'react-native-reanimated';
import { useGoalRulerLabel } from '@/features/onboarding/hooks/useGoalRulerArtwork';
import { styles } from './GoalRuler.styles';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** Decorative, display-only Inter labels; the parent owns the accessible adjustable value. */
export function GoalRulerLabel(props: Parameters<typeof useGoalRulerLabel>[0]) {
  const { labelStyle, labelProps, focusStyle } = useGoalRulerLabel(props);

  return (
    <Animated.View style={[styles.labelSlot, labelStyle]}>
      <AnimatedTextInput
        animatedProps={labelProps}
        editable={false}
        focusable={false}
        showSoftInputOnFocus={false}
        contextMenuHidden
        caretHidden
        accessible={false}
        allowFontScaling={false}
        pointerEvents="none"
        underlineColorAndroid="transparent"
        style={[styles.label, focusStyle]}
      />
    </Animated.View>
  );
}
