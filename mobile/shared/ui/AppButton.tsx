import { Pressable, Text } from 'react-native';

import { styles } from './AppButton.styles';

type AppButtonProps = {
  label: string;
  fontFamily: string;
  onPress: () => void;
  testID?: string;
};

export function AppButton({ label, fontFamily, onPress, testID }: AppButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      testID={testID}
    >
      <Text style={[styles.label, { fontFamily }]}>{label}</Text>
    </Pressable>
  );
}
