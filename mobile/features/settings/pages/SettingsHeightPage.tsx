import { Pressable, ScrollView, View } from 'react-native';
import { useSettingsHeightController } from '@/features/settings/hooks/useSettingsHeightController';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { SettingsHeightAbout } from '@/features/settings/ui/SettingsHeightAbout';
import { SettingsHeightPicker } from '@/features/settings/ui/SettingsHeightPicker';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './SettingsHeightPage.styles';

/** 身高编辑与保存位于同一内容流，真实安全区和底栏由上层导航负责。 */
export default function SettingsHeightPage() {
  const controller = useSettingsHeightController();

  const { language, copy, active, busy } = controller;
  const text = copy.settingsHeight;

  return (
    <View style={styles.screen} testID="settings-height-page">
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
            <SettingsHeightPicker
              language={language}
              copy={text}
              valueCm={controller.valueCm}
              unselected={controller.unselected}
              disabled={!controller.editable}
              ruler={controller.ruler}
              onAdjust={controller.adjust}
            />

            <SettingsHeightAbout
              language={language}
              copy={text}
              clearPending={controller.clearPending}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.clear}
              accessibilityHint={text.clearHint}
              accessibilityState={{ disabled: !controller.editable }}
              disabled={!controller.editable}
              onPress={controller.clear}
              style={({ pressed }) => [styles.clear, pressed && styles.clearPressed]}
              testID="settings-height-clear"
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
                testID="settings-height-save"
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
          testID="settings-height-load-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.saveError ? text.saveError : null}
          active={active}
          retry={{ label: copy.common.retry, onPress: controller.save, disabled: busy }}
          testID="settings-height-save-error"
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
          testID="settings-height-conflict"
        />
      </ScrollView>
    </View>
  );
}
