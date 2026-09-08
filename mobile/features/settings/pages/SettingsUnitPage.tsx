import { ScrollView, View } from 'react-native';
import { useSettingsUnitController } from '@/features/settings/hooks/useSettingsUnitController';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { SettingsUnitPreview } from '@/features/settings/ui/SettingsUnitPreview';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { RadioOption } from '@/shared/ui/RadioOption';
import { weightUnits } from '@/shared/utils/weight';
import { styles } from './SettingsUnitPage.styles';

/** 单位页按 Figma 直接选择，底栏与安全区由父导航持有。 */
export default function SettingsUnitPage() {
  const controller = useSettingsUnitController();

  const { language, copy, weightUnit, active, busy } = controller;
  const text = copy.settingsUnit;

  let previewLabel = text.preview;

  if (controller.loading) {
    previewLabel = copy.settings.loading;
  } else if (busy) {
    previewLabel = copy.common.saving;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="never"
      alwaysBounceVertical={false}
      testID="settings-unit-page"
    >
      <SettingsEditorHeader
        language={language}
        title={text.title}
        subtitle={text.subtitle}
        backLabel={copy.common.back}
        disabled={busy}
        onBack={controller.back}
      />

      {weightUnit && (
        <View style={styles.body}>
          <SettingsUnitPreview
            language={language}
            label={previewLabel}
            value={controller.value}
            symbol={copy.unit.symbols[weightUnit]}
            descriptor={text.descriptors[weightUnit]}
          />

          <View
            style={styles.options}
            accessibilityRole="radiogroup"
            accessibilityLabel={text.title}
          >
            {weightUnits.map((unit) => (
              <RadioOption
                key={unit}
                label={text.options[unit]}
                language={language}
                textLanguage={language}
                selected={unit === weightUnit}
                disabled={!controller.editable}
                busy={busy}
                onPress={() => controller.chooseUnit(unit)}
                testID={`settings-unit-option-${unit}`}
              />
            ))}
          </View>

          <View style={styles.conversionSlot}>
            <AppText language={language} style={styles.conversion}>
              {text.conversion}
            </AppText>
          </View>

          <View style={styles.notice}>
            <View style={styles.noticeTitleSlot}>
              <AppText language={language} weight="medium" style={styles.noticeTitle}>
                {text.noticeTitle}
              </AppText>
            </View>

            <AppText language={language} style={styles.noticeBody}>
              {text.noticeBody}
            </AppText>
          </View>
        </View>
      )}

      <InlineErrorNotice
        language={language}
        message={controller.loadError ? copy.settings.loadError : null}
        active={active}
        retry={{
          label: copy.common.retry,
          onPress: controller.reload,
          disabled: controller.loading || busy,
        }}
        testID="settings-unit-load-error"
      />

      <InlineErrorNotice
        language={language}
        message={controller.saveError ? text.saveError : null}
        active={active}
        retry={{ label: copy.common.retry, onPress: controller.retrySave, disabled: busy }}
        testID="settings-unit-save-error"
      />

      <InlineErrorNotice
        language={language}
        message={controller.conflict ? text.conflict : null}
        active={active}
        retry={{
          label: text.reload,
          onPress: controller.reload,
          disabled: controller.loading || busy,
        }}
        testID="settings-unit-conflict"
      />
    </ScrollView>
  );
}
