import { Pressable } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppButton.styles';

type AppButtonProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  testID?: string;
};

export function AppButton({ fonts, label, onPress, testID }: AppButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      testID={testID}
    >
      <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
        {label}
      </ScriptAwareText>
    </Pressable>
  );
}
