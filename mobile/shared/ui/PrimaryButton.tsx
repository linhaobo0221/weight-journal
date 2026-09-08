import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './PrimaryButton.styles';

type Props = Readonly<{
  label: string;
  language: AppLanguage;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  tone?: 'accent' | 'danger';
  accessibilityHint?: string;
}>;

/** Figma 默认、按下、禁用三态保持相同触摸区域。 */
export function PrimaryButton({
  label,
  language,
  onPress,
  disabled = false,
  testID,
  tone = 'accent',
  accessibilityHint,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'danger' && styles.danger,
        pressed && !disabled && (tone === 'danger' ? styles.dangerPressed : styles.pressed),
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
