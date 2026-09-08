import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import BackspaceIcon from '@/assets/shared/icon-backspace.svg';
import type { NumericKeyValue } from '@/shared/constants/numericKeypad';
import { useNumericKeyMotion } from '@/shared/hooks/useNumericKeyMotion';
import { AppText } from './AppText';
import { styles } from './NumericKey.styles';

type Props = { value: NumericKeyValue; label: string; disabled: boolean; onPress: () => void };

/** Same touch target, feedback and font contract for decimal, digits and backspace. */
export function NumericKey({ value, label, disabled, onPress }: Props) {
  const feedback = useNumericKeyMotion(disabled);

  return (
    <Animated.View style={[styles.key, feedback.style, disabled && styles.disabled]}>
      <Pressable
        style={styles.pressable}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => feedback.setPressed(true)}
        onPressOut={() => feedback.setPressed(false)}
        testID={`numeric-key-${value === '.' ? 'decimal' : value}`}
      >
        {value === 'delete' ? (
          <View style={styles.icon}>
            <BackspaceIcon width={22} height={14} accessible={false} />
          </View>
        ) : (
          <View style={styles.textSlot}>
            <AppText language="en" weight="medium" maxFontSizeMultiplier={1.5} style={styles.text}>
              {value}
            </AppText>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}
