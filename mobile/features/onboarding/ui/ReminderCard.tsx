import { Pressable, View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import { ReminderToggle } from '@/features/onboarding/ui/ReminderToggle';
import type { ReminderPeriod, ReminderPreference } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { formatLocalTime } from '@/shared/utils/localTime';
import { styles } from './ReminderCard.styles';

type Props = {
  period: ReminderPeriod;
  language: AppLanguage;
  copy: Translations['reminder'];
  reminder: ReminderPreference;
  onToggle: () => void;
  onEditTime: () => void;
};

export function ReminderCard({ period, language, copy, reminder, onToggle, onEditTime }: Props) {
  const night = period === 'evening';
  const Icon = night ? MoonIcon : SunIcon;
  const content = copy[period];
  const time = formatLocalTime(reminder.minuteOfDay);

  return (
    <View style={styles.card}>
      <ReminderToggle
        label={content.label}
        language={language}
        value={reminder.enabled}
        onToggle={onToggle}
        testID={`${period}-toggle`}
      />

      <View style={[styles.body, night ? styles.evening : styles.morning]}>
        <View style={styles.row}>
          <View style={styles.iconSlot}>
            <Icon width={20} height={20} style={styles.icon} accessible={false} />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${content.label} ${time}`}
            accessibilityHint={copy.edit}
            onPress={onEditTime}
            style={({ pressed }) => [styles.timeButton, pressed && styles.pressed]}
            testID={`${period}-time`}
          >
            <View style={styles.timeSlot}>
              <AppText
                language={language}
                maxFontSizeMultiplier={1.5}
                numberOfLines={1}
                style={[styles.time, night && styles.nightTime]}
              >
                {time}
              </AppText>
            </View>

            <View style={styles.arrowSlot}>
              <AppText
                language={language}
                style={[styles.arrow, night && styles.nightMuted]}
                accessible={false}
              >
                ›
              </AppText>
            </View>
          </Pressable>
        </View>

        <View style={styles.secondary}>
          <View style={styles.descriptionSlot}>
            <AppText language={language} style={[styles.description, night && styles.nightMuted]}>
              {content.description}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${content.label} · ${copy.edit}`}
            onPress={onEditTime}
            style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
            hitSlop={11}
          >
            <AppText language={language} style={[styles.editText, night && styles.nightMuted]}>
              {copy.edit}
            </AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
