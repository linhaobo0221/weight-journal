import { Pressable, ScrollView, View } from 'react-native';
import { useSettingsGoalController } from '@/features/settings/hooks/useSettingsGoalController';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { SettingsGoalNotice } from '@/features/settings/ui/SettingsGoalNotice';
import { SettingsGoalPicker } from '@/features/settings/ui/SettingsGoalPicker';
import { SettingsGoalProgressCard } from '@/features/settings/ui/SettingsGoalProgressCard';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './SettingsGoalPage.styles';

/** 保存操作接在本页内容之后，底部导航由共通导航壳层持有。 */
export default function SettingsGoalPage() {
  const controller = useSettingsGoalController();

  const { language, copy, active, busy, presentation } = controller;
  const text = copy.settingsGoal;

  return (
    <View style={styles.screen} testID="settings-goal-page">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <SettingsEditorHeader
          language={language}
          title={text.title}
          subtitle={text.subtitle}
          backLabel={copy.common.back}
          disabled={busy}
          onBack={controller.back}
        />

        {controller.ready && (
          <View style={styles.body}>
            <SettingsGoalPicker
              language={language}
              copy={text}
              unit={controller.unit}
              value={controller.value}
              maxTick={controller.maxTick}
              unselected={controller.unselected}
              ruler={controller.ruler}
              onAdjust={controller.adjust}
              disabled={!controller.editable}
            />

            <SettingsGoalProgressCard
              language={language}
              label={text.remainingLabel}
              presentation={presentation}
              loading={controller.recordsLoading}
            />

            <SettingsGoalNotice
              language={language}
              title={text.noticeTitle}
              message={controller.clearPending ? text.clearPending : text.noticeBody}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.clear}
              accessibilityHint={text.clearHint}
              accessibilityState={{ disabled: !controller.editable }}
              disabled={!controller.editable}
              onPress={controller.clear}
              style={({ pressed }) => [styles.clear, pressed && styles.clearPressed]}
              testID="settings-goal-clear"
            >
              <AppText language={language} weight="medium" style={styles.clearText}>
                {text.clear}
              </AppText>
            </Pressable>

            <View style={styles.save}>
              <PrimaryButton
                language={language}
                label={busy ? copy.common.saving : text.save}
                disabled={!controller.canSave}
                onPress={controller.save}
                testID="settings-goal-save"
              />
            </View>
          </View>
        )}

        {controller.loading && (
          <AppText language={language} style={styles.loading} accessibilityLiveRegion="polite">
            {copy.settings.loading}
          </AppText>
        )}

        <InlineErrorNotice
          language={language}
          message={controller.loadError ? copy.settings.loadError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.loadSession,
            disabled: controller.loading || busy,
          }}
          testID="settings-goal-load-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.recordsError ? text.recordsError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.refreshRecords,
            disabled: controller.recordsLoading || busy,
          }}
          testID="settings-goal-records-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.saveError ? text.saveError : null}
          active={active}
          retry={{ label: copy.common.retry, onPress: controller.save, disabled: busy }}
          testID="settings-goal-save-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.conflict ? text.conflict : null}
          active={active}
          retry={{
            label: text.reload,
            onPress: controller.loadSession,
            disabled: controller.loading || busy,
          }}
          testID="settings-goal-conflict"
        />
      </ScrollView>
    </View>
  );
}
