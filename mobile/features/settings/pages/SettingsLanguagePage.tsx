import { ScrollView, View } from 'react-native';
import { useSettingsLanguageController } from '@/features/settings/hooks/useSettingsLanguageController';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { AppText } from '@/shared/ui/AppText';
import { InfoNotice } from '@/shared/ui/InfoNotice';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { LanguageOptions } from '@/shared/ui/LanguageOptions';
import { styles } from './SettingsLanguagePage.styles';

/** 当前使用的是解析后的语言，选中项仍表示 SQLite 保存的原始偏好。 */
export default function SettingsLanguagePage() {
  const controller = useSettingsLanguageController();

  const { language, copy, languagePreference, active, busy } = controller;
  const text = copy.settingsLanguage;

  let currentLabel = text.current;

  if (controller.loading) {
    currentLabel = copy.settings.loading;
  } else if (busy) {
    currentLabel = copy.common.saving;
  }

  const hasFeedback =
    controller.loadError ||
    controller.saveError ||
    controller.conflict ||
    controller.notificationError;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="never"
      alwaysBounceVertical={false}
      testID="settings-language-page"
    >
      <SettingsEditorHeader
        language={language}
        title={text.title}
        subtitle={text.subtitle}
        backLabel={copy.common.back}
        disabled={busy}
        onBack={controller.back}
      />

      {languagePreference && (
        <View style={styles.body}>
          <View style={styles.currentCard}>
            <View style={styles.currentLabelSlot}>
              <AppText language={language} style={styles.currentLabel}>
                {currentLabel}
              </AppText>
            </View>

            <View style={styles.currentValueSlot}>
              <AppText language={language} weight="medium" style={styles.currentValue}>
                {text.currentName}
              </AppText>
            </View>
          </View>

          <LanguageOptions
            language={language}
            selectedLanguage={languagePreference}
            labels={copy.language}
            accessibilityLabel={text.title}
            disabled={!controller.editable}
            busy={busy}
            onSelect={controller.chooseLanguage}
            testIDPrefix="settings-language-option"
          />

          <InfoNotice language={language} title={text.noticeTitle} body={text.noticeBody} />
        </View>
      )}

      <View style={[styles.feedback, hasFeedback && styles.feedbackVisible]}>
        <InlineErrorNotice
          language={language}
          message={controller.loadError ? copy.settings.loadError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.reload,
            disabled: !active || controller.loading || busy,
          }}
          testID="settings-language-load-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.saveError ? text.saveError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.retrySave,
            disabled: !active || busy,
          }}
          testID="settings-language-save-error"
        />

        <InlineErrorNotice
          language={language}
          message={controller.conflict ? text.conflict : null}
          active={active}
          retry={{
            label: text.reload,
            onPress: controller.reload,
            disabled: !active || controller.loading || busy,
          }}
          testID="settings-language-conflict"
        />

        <InlineErrorNotice
          language={language}
          message={controller.notificationError ? text.syncError : null}
          active={active}
          retry={{
            label: copy.common.retry,
            onPress: controller.retryNotifications,
            disabled: !controller.editable,
          }}
          testID="settings-language-sync-error"
        />
      </View>
    </ScrollView>
  );
}
