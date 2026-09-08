import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsPrivacyController } from '@/features/settings/hooks/useSettingsPrivacyController';
import { PrivacyHero } from '@/features/settings/ui/PrivacyHero';
import { PrivacyPrincipleRow } from '@/features/settings/ui/PrivacyPrincipleRow';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { SettingsRow } from '@/features/settings/ui/SettingsRow';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { styles } from './SettingsPrivacyPage.styles';

/** 隐私说明使用完整页面；上下安全区分别由根导航和此页负责一次。 */
export default function SettingsPrivacyPage() {
  const controller = useSettingsPrivacyController();

  const { language, copy, active, opening } = controller;
  const text = copy.settingsPrivacy;

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="settings-privacy-page">
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <View>
          <SettingsEditorHeader
            language={language}
            title={text.title}
            subtitle={text.subtitle}
            backLabel={copy.common.back}
            disabled={!active}
            onBack={controller.back}
          />

          <View style={styles.body}>
            <PrivacyHero language={language} title={text.heroTitle} caption={text.heroCaption} />

            <View>
              {(['local', 'account', 'uploads'] as const).map((principle, index) => (
                <PrivacyPrincipleRow
                  key={principle}
                  language={language}
                  index={String(index + 1).padStart(2, '0')}
                  title={text.principles[principle].title}
                  message={text.principles[principle].message}
                />
              ))}
            </View>

            <View style={styles.actions}>
              {(['create', 'restore'] as const).map((action) => (
                <View key={action} style={styles.actionCard}>
                  <SettingsRow
                    language={language}
                    label={text.actions[action]}
                    value=""
                    navigationIndicator="arrow"
                    unavailableHint={text.backupUnavailable}
                    onPress={
                      action === 'create' ? controller.openBackupPassword : controller.openRestore
                    }
                    disabled={!active || opening}
                    testID={`privacy-backup-${action}`}
                  />
                </View>
              ))}
            </View>

            <InlineErrorNotice
              language={language}
              message={controller.linkError ? text.linkError : null}
              active={active}
              retry={{
                label: copy.common.retry,
                onPress: controller.retryDocument,
                disabled: !active || opening,
              }}
              testID="privacy-link-error"
            />
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.legal}>
            <Pressable
              onPress={() => void controller.openDocument('privacy')}
              disabled={!active || opening}
              accessibilityRole="link"
              accessibilityLabel={text.legal.privacy}
              accessibilityState={{ disabled: !active || opening, busy: opening }}
              hitSlop={{ top: 11, bottom: 11 }}
              style={styles.legalLink}
              testID="privacy-policy-link"
            >
              {({ pressed }) => (
                <AppText
                  language={language}
                  style={[styles.legalText, pressed && styles.pressedLink]}
                >
                  {text.legal.privacy}
                </AppText>
              )}
            </Pressable>

            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <AppText language={language} style={styles.legalText}>
                {'       ·       '}
              </AppText>
            </View>

            <Pressable
              onPress={() => void controller.openDocument('terms')}
              disabled={!active || opening}
              accessibilityRole="link"
              accessibilityLabel={text.legal.terms}
              accessibilityState={{ disabled: !active || opening, busy: opening }}
              hitSlop={{ top: 11, bottom: 11 }}
              style={styles.legalLink}
              testID="privacy-terms-link"
            >
              {({ pressed }) => (
                <AppText
                  language={language}
                  style={[styles.legalText, pressed && styles.pressedLink]}
                >
                  {text.legal.terms}
                </AppText>
              )}
            </Pressable>
          </View>

          <View style={styles.signatureSlot}>
            <AppText language={language} style={styles.signature}>
              {text.signature}
            </AppText>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
