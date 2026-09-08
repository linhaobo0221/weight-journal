import { Pressable, View } from 'react-native';
import { useToggleMotion } from '@/shared/hooks/useToggleMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { SwitchTrack } from '@/shared/ui/SwitchTrack';
import { styles } from './SettingsReminderRow.styles';

type Props = {
  language: AppLanguage;
  label: string;
  time: string;
  enabled: boolean;
  disabled: boolean;
  busy: boolean;
  editHint: string;
  onEditTime: () => void;
  onToggle: () => void;
  testID: string;
};

/** 时间入口与开关互相独立，关闭提醒不会改动已保存时间。 */
export function SettingsReminderRow({
  language,
  label,
  time,
  enabled,
  disabled,
  busy,
  editHint,
  onEditTime,
  onToggle,
  testID,
}: Props) {
  const motion = useToggleMotion(enabled);

  return (
    <View style={styles.row}>
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <Pressable
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label} ${time}`}
        accessibilityHint={editHint}
        accessibilityState={{ disabled, busy }}
        onPress={onEditTime}
        hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
        style={styles.timeSlot}
        testID={`${testID}-time`}
      >
        {({ pressed }) => (
          <View style={styles.timeContent}>
            <View
              pointerEvents="none"
              style={[styles.timeFeedback, pressed && styles.timePressed]}
            />

            <AppText language={language} style={styles.time}>
              {time}
            </AppText>
          </View>
        )}
      </Pressable>

      <Pressable
        disabled={disabled}
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityState={{ checked: enabled, disabled, busy }}
        onPress={onToggle}
        onPressIn={() => motion.setPressed(true)}
        onPressOut={() => motion.setPressed(false)}
        hitSlop={10}
        style={styles.switchButton}
        testID={`${testID}-toggle`}
      >
        <SwitchTrack trackStyle={motion.trackStyle} thumbStyle={motion.thumbStyle} />
      </Pressable>
    </View>
  );
}
