import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { useReminderController } from '@/features/onboarding/hooks/useReminderController';
import { ReminderToggle } from '@/features/onboarding/ui/ReminderToggle';
import type { ReminderPeriod } from '@/features/settings';
import { colors } from '@/shared/constants/designTokens';
import { AppText } from '@/shared/ui/AppText';
import { formatLocalTime } from '@/shared/utils/localTime';
import { getTimeInputSize, styles } from './ReminderCard.styles';

type Props = { period: ReminderPeriod; controller: ReturnType<typeof useReminderController> };
export function ReminderCard({ period, controller }: Props) {
  const { language, copy, reminders } = controller;
  const { fontScale } = useWindowDimensions();
  const editing = controller.editing === period;
  const night = period === 'evening';
  const Icon = night ? MoonIcon : SunIcon;
  const content = copy.reminder[period];
  const time = formatLocalTime(reminders[period].minuteOfDay);
  const inputStyle = [styles.input, getTimeInputSize(fontScale), night && styles.nightTime];
  return (
    <View style={styles.card}>
      <ReminderToggle
        label={content.label}
        language={language}
        value={reminders[period].enabled}
        onToggle={() => controller.toggle(period)}
        testID={`${period}-toggle`}
      />
      <View style={[styles.body, night ? styles.evening : styles.morning]}>
        <View style={styles.row}>
          <View style={styles.iconSlot}>
            <Icon width={20} height={20} style={styles.icon} accessible={false} />
          </View>
          {editing ? (
            <View style={styles.inputs}>
              <TextInput
                ref={controller.hourRef}
                value={controller.hour}
                onChangeText={controller.changeHour}
                accessibilityLabel={`${content.label} · ${copy.reminder.hour}`}
                accessibilityLanguage={language}
                inputMode="numeric"
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => controller.minuteRef.current?.focus()}
                autoComplete="off"
                autoCorrect={false}
                maxFontSizeMultiplier={1.5}
                selectionColor={colors.action}
                cursorColor={colors.action}
                style={inputStyle}
                testID={`${period}-hour`}
              />
              <AppText
                language={language}
                maxFontSizeMultiplier={1.5}
                style={[styles.time, night && styles.nightTime]}
                accessible={false}
              >
                :
              </AppText>
              <TextInput
                ref={controller.minuteRef}
                value={controller.minute}
                onChangeText={controller.changeMinute}
                accessibilityLabel={`${content.label} · ${copy.reminder.minute}`}
                accessibilityLanguage={language}
                inputMode="numeric"
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                returnKeyType="done"
                submitBehavior="submit"
                onSubmitEditing={controller.finishInput}
                autoComplete="off"
                autoCorrect={false}
                maxFontSizeMultiplier={1.5}
                selectionColor={colors.action}
                cursorColor={colors.action}
                style={inputStyle}
                testID={`${period}-minute`}
              />
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${content.label} ${time}`}
              accessibilityHint={copy.reminder.edit}
              onPress={() => controller.beginInput(period)}
              style={styles.timeButton}
              testID={`${period}-time`}
            >
              <AppText
                language={language}
                maxFontSizeMultiplier={1.5}
                style={[styles.time, night && styles.nightTime]}
              >
                {time}
              </AppText>
              <AppText
                language={language}
                style={[styles.arrow, night && styles.nightMuted]}
                accessible={false}
              >
                ›
              </AppText>
            </Pressable>
          )}
        </View>
        <View style={styles.secondary}>
          <AppText language={language} style={[styles.description, night && styles.nightMuted]}>
            {content.description}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              editing ? copy.common.done : `${content.label} · ${copy.reminder.edit}`
            }
            onPress={() => (editing ? controller.finishInput() : controller.beginInput(period))}
            style={styles.edit}
            hitSlop={11}
          >
            <AppText language={language} style={[styles.editText, night && styles.nightMuted]}>
              {editing ? copy.common.done : copy.reminder.edit}
            </AppText>
          </Pressable>
        </View>
      </View>
      {editing && controller.error && (
        <AppText
          language={language}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {controller.error}
        </AppText>
      )}
    </View>
  );
}
