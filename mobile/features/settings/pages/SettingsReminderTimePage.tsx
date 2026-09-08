import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSettingsReminderTimeController } from '@/features/settings/hooks/useSettingsReminderTimeController';
import type { ReminderPeriod } from '@/features/settings/model/userSettings';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { appRoutes } from '@/shared/constants/routes';
import { AppText } from '@/shared/ui/AppText';
import { InfoNotice } from '@/shared/ui/InfoNotice';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { TimeReadout } from '@/shared/ui/TimeReadout';
import { TimeWheel } from '@/shared/ui/TimeWheel';
import { styles } from './SettingsReminderTimePage.styles';

function SettingsReminderTimeEditor({ period }: { readonly period: ReminderPeriod }) {
  const controller = useSettingsReminderTimeController(period);

  const { language, copy, picker, active, busy } = controller;
  const content = copy.reminderTime[period];
  const text = copy.settingsReminderTime;

  const hasFeedback =
    controller.loadError ||
    controller.saveError ||
    controller.conflict ||
    controller.notificationError;

  return (
    <GestureDetector gesture={picker.scrollGesture}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
        testID={`settings-${period}-time-page`}
      >
        <SettingsEditorHeader
          language={language}
          title={content.title}
          subtitle={copy.reminderTime.subtitle}
          backLabel={copy.common.back}
          disabled={busy}
          onBack={controller.back}
        />

        {controller.ready && (
          <>
            <View style={styles.body}>
              <TimeReadout
                tone={period === 'evening' ? 'night' : 'day'}
                label={content.label}
                language={language}
                scale={picker.scale}
                displayProps={picker.displayProps}
              />

              <TimeWheel
                hour={picker.hour}
                minute={picker.minute}
                tone={period === 'evening' ? 'cool' : 'warm'}
                language={language}
                labels={{
                  hour: copy.reminderTime.hour,
                  minute: copy.reminderTime.minute,
                  hint: copy.reminderTime.wheelHint,
                }}
                scale={picker.scale}
                reduceMotion={picker.reduceMotion}
              />

              <InfoNotice
                language={language}
                title={content.noticeTitle}
                body={content.noticeBody}
              />
            </View>

            <View style={styles.save}>
              <PrimaryButton
                language={language}
                label={busy ? copy.common.saving : copy.reminderTime.save}
                disabled={!controller.canSave}
                onPress={controller.save}
                testID="settings-reminder-time-save"
              />
            </View>
          </>
        )}

        {controller.loading && (
          <AppText language={language} style={styles.loading} accessibilityLiveRegion="polite">
            {copy.settings.loading}
          </AppText>
        )}

        <View style={[styles.feedback, hasFeedback && styles.feedbackVisible]}>
          <InlineErrorNotice
            language={language}
            message={controller.loadError ? copy.settings.loadError : null}
            active={active}
            retry={{
              label: copy.common.retry,
              onPress: controller.loadSession,
              disabled: !active || controller.loading || busy,
            }}
            testID="settings-reminder-time-load-error"
          />

          <InlineErrorNotice
            language={language}
            message={controller.saveError ? text.saveError : null}
            active={active}
            retry={{
              label: copy.common.retry,
              onPress: controller.save,
              disabled: !active || busy,
            }}
            testID="settings-reminder-time-save-error"
          />

          <InlineErrorNotice
            language={language}
            message={controller.conflict ? text.conflict : null}
            active={active}
            retry={{
              label: text.reload,
              onPress: controller.loadSession,
              disabled: !active || controller.loading || busy,
            }}
            testID="settings-reminder-time-conflict"
          />

          <InlineErrorNotice
            language={language}
            message={controller.notificationError ? text.syncError : null}
            active={active}
            retry={{
              label: copy.common.retry,
              onPress: controller.save,
              disabled: !active || busy,
            }}
            testID="settings-reminder-time-sync-error"
          />
        </View>
      </ScrollView>
    </GestureDetector>
  );
}

export default function SettingsReminderTimePage() {
  const { period } = useLocalSearchParams<{ period?: string | string[] }>();

  if (period !== 'morning' && period !== 'evening') {
    return <Redirect href={appRoutes.settings} />;
  }

  return <SettingsReminderTimeEditor key={period} period={period} />;
}
