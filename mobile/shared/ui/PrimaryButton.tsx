import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './PrimaryButton.styles';

type Props = {
  label: string;
  language: AppLanguage;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
};

/** Figma Default, Pressed and Disabled variants keep the same touch target. */
export function PrimaryButton({ label, language, onPress, disabled = false, testID }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
      testID={testID}
    >
      <View style={styles.label}>
        <AppText
          language={language}
          weight="medium"
          style={[styles.text, disabled && styles.disabledText]}
        >
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
