import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useReminderToggle } from '@/features/onboarding/hooks/useReminderToggle';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './ReminderToggle.styles';

type Props = {
  label: string;
  language: AppLanguage;
  value: boolean;
  onToggle: () => void;
  testID: string;
};

export function ReminderToggle({ label, language, value, onToggle, testID }: Props) {
  const motion = useReminderToggle(value);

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

      <Animated.View style={[styles.track, motion.trackStyle]} accessible={false}>
        <Animated.View style={[styles.thumb, motion.thumbStyle]} />
      </Animated.View>
    </Pressable>
  );
}
