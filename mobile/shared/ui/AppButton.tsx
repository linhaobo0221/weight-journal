import { Pressable } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppButton.styles';

type AppButtonProps = {
  disabled?: boolean;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  testID?: string;
  tone?: 'danger' | 'primary';
};

export function AppButton({
  disabled = false,
  fonts,
  label,
  onPress,
  testID,
  tone = 'primary',
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
      testID={testID}
    >
      <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
        {label}
      </ScriptAwareText>
    </Pressable>
  );
}
