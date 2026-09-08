import { Pressable, View } from 'react-native';
import { useToggleMotion } from '@/shared/hooks/useToggleMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { SwitchTrack } from '@/shared/ui/SwitchTrack';
import { styles } from './ReminderToggle.styles';

type Props = {
  label: string;
  language: AppLanguage;
  value: boolean;
  onToggle: () => void;
  testID: string;
};

export function ReminderToggle({ label, language, value, onToggle, testID }: Props) {
  const motion = useToggleMotion(value);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={onToggle}
      onPressIn={() => motion.setPressed(true)}
      onPressOut={() => motion.setPressed(false)}
      style={styles.row}
      testID={testID}
    >
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <SwitchTrack trackStyle={motion.trackStyle} thumbStyle={motion.thumbStyle} />
    </Pressable>
  );
}
