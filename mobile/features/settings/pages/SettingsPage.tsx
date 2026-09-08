import { useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useSettingsController } from '@/features/settings/hooks/useSettingsController';
import { SettingsGoalCard } from '@/features/settings/ui/SettingsGoalCard';
import { SettingsReminderRow } from '@/features/settings/ui/SettingsReminderRow';
import { SettingsRow } from '@/features/settings/ui/SettingsRow';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { styles } from './SettingsPage.styles';

/** 设置作为一级 Tab 挂载，底栏和安全区继续由现有导航壳层负责。 */
export default function SettingsPage() {
  const controller = useSettingsController();

  const scroll = useRef<ScrollView>(null);

  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });

  useScrollToTop(scrollToTop);

  const { settings, presentation, language, copy, active, busy } = controller;

  if (!settings || !presentation) {
    return null;
  }

  return (
    <ScrollView
      ref={scroll}
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="never"
      alwaysBounceVertical={false}
      testID="settings-main"
    >
      <View style={styles.header}>
        <AppText language={language} weight="bold" accessibilityRole="header" style={styles.title}>
          {copy.settings.title}
        </AppText>

        <View style={styles.subtitleSlot}>
          <AppText language={language} style={styles.subtitle}>
            {copy.settings.subtitle}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <SettingsGoalCard
          language={language}
          copy={copy.settings}
          goal={presentation.goal}
          unit={presentation.unit}
          loading={controller.loading && !controller.hasRecordsSnapshot}
          onEdit={controller.editGoal}
          disabled={!active || busy || controller.saveError}
        />

        <View style={styles.group}>
          <SettingsRow
            language={language}
            label={copy.settings.height}
            value={presentation.height}
            unavailableHint={copy.settings.unavailableHint}
            onPress={controller.editHeight}
            disabled={!active || busy || controller.saveError}
            testID="settings-height"
          />

          <SettingsRow
            language={language}
            label={copy.settings.weightUnit}
            value={presentation.unit}
            unavailableHint={copy.settings.unavailableHint}
            onPress={controller.editUnit}
            disabled={!active || busy || controller.saveError}
            testID="settings-unit"
          />
        </View>

        <View style={styles.group}>
          {(['morning', 'evening'] as const).map((period) => (
            <SettingsReminderRow
              key={period}
              language={language}
              label={copy.settings.reminders[period]}
              time={presentation.reminderTimes[period]}
              enabled={settings.reminders[period].enabled}
              disabled={!controller.canToggle}
              busy={busy}
              editHint={copy.reminder.edit}
              onEditTime={() => controller.editReminderTime(period)}
              onToggle={() => controller.toggleReminder(period)}
              testID={`settings-${period}`}
            />
          ))}
        </View>

        <View style={styles.group}>
          <SettingsRow
            language={language}
            valueLanguage={presentation.languageOfName}
            label={copy.settings.appLanguage}
            value={presentation.languageName}
            unavailableHint={copy.settings.unavailableHint}
            onPress={controller.editLanguage}
            disabled={!active || busy || controller.saveError}
            testID="settings-language"
          />

          <SettingsRow
            language={language}
            label={copy.settings.dataPrivacy}
            value=""
            unavailableHint={copy.settings.unavailableHint}
            onPress={controller.openPrivacy}
            disabled={!active || busy || controller.saveError}
            testID="settings-privacy"
          />
        </View>

        <InlineErrorNotice
          language={language}
          message={controller.loadError ? copy.settings.loadError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.refresh,
            disabled: controller.loading || busy,
          }}
          testID="settings-load-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.saveError ? copy.settings.saveError : null}
          active={active}
          retry={{ label: copy.common.retry, onPress: controller.retrySave, disabled: busy }}
          testID="settings-save-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.notificationMessage}
          active={active}
          retry={{
            label:
              controller.notificationNotice === 'permission'
                ? copy.settings.openSystemSettings
                : copy.common.retry,

            onPress:
              controller.notificationNotice === 'permission'
                ? controller.openSystemSettings
                : controller.retryNotifications,

            disabled: busy,
          }}
          testID="settings-notification-notice"
        />

        <InlineErrorNotice
          language={language}
          message={controller.notificationError ? copy.settings.notifications.sync : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.retryNotifications,
            disabled: busy,
          }}
          testID="settings-notification-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.systemSettingsError ? copy.settings.systemSettingsError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.openSystemSettings,
            disabled: busy,
          }}
          testID="settings-system-settings-error"
        />
      </View>
    </ScrollView>
  );
}
