import { View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardProvider } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackupPasswordController } from '@/features/settings/hooks/useBackupPasswordController';
import { useBackupPasswordKeyboard } from '@/features/settings/hooks/useBackupPasswordKeyboard';
import { BackupPasswordField } from '@/features/settings/ui/BackupPasswordField';
import { BackupPasswordIntro } from '@/features/settings/ui/BackupPasswordIntro';
import { BackupPasswordNotice } from '@/features/settings/ui/BackupPasswordNotice';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './BackupPasswordPage.styles';

function BackupPasswordContent() {
  const controller = useBackupPasswordController();
  const insets = useSafeAreaInsets();

  const { language, copy, active, validation } = controller;
  const text = copy.backupPassword;

  const keyboard = useBackupPasswordKeyboard(active);

  const mismatchFeedback = useErrorMessageMotion(
    validation.confirmationInvalid ? text.mismatch.title : null,
    active,
  );

  const formatFeedback = useErrorMessageMotion(
    validation.passwordInvalid ? text.passwordPlaceholder : null,
    active,
  );

  const mismatchVisible = mismatchFeedback.displayMessage !== null;

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="backup-password-page">
      <KeyboardAwareScrollView
        ref={keyboard.scrollView}
        style={styles.screen}
        contentContainerStyle={styles.content}
        mode="insets"
        bottomOffset={keyboard.bottomOffset}
        extraKeyboardSpace={-insets.bottom}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustKeyboardInsets={false}
        automaticallyAdjustsScrollIndicatorInsets={false}
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        removeClippedSubviews={false}
        onContentSizeChange={keyboard.ensureVisible}
      >
        <View>
          <SettingsEditorHeader
            language={language}
            title={text.title}
            subtitle={text.subtitle}
            backLabel={copy.common.back}
            disabled={!active}
            onBack={() => {
              keyboard.dismiss();
              controller.back();
            }}
          />

          <View style={styles.body}>
            <BackupPasswordIntro
              language={language}
              title={mismatchVisible ? text.mismatch.introTitle : text.introTitle}
              caption={mismatchVisible ? text.mismatch.introCaption : text.introCaption}
              mismatch={mismatchVisible}
            />

            <BackupPasswordField
              language={language}
              label={text.passwordLabel}
              placeholder={text.passwordPlaceholder}
              value={controller.password}
              invalid={validation.passwordInvalid}
              errorHint={text.passwordPlaceholder}
              editable={active}
              inputRef={keyboard.passwordInput}
              returnKeyType="next"
              onChange={controller.changePassword}
              onBlur={controller.validatePassword}
              onSubmit={() => {
                controller.validatePassword();
                keyboard.focusConfirmation();
              }}
              onFocus={keyboard.focusInput}
              onFocusedLayout={keyboard.ensureVisible}
              testID="backup-password-input"
            />

            <BackupPasswordField
              language={language}
              label={text.confirmationLabel}
              placeholder={text.confirmationPlaceholder}
              value={controller.confirmation}
              invalid={validation.confirmationInvalid}
              errorHint={text.mismatch.title}
              editable={active}
              inputRef={keyboard.confirmationInput}
              returnKeyType="done"
              onChange={controller.changeConfirmation}
              onBlur={controller.validateConfirmation}
              onSubmit={() => {
                controller.validateConfirmation();
                keyboard.dismiss();
              }}
              onFocus={keyboard.focusInput}
              onFocusedLayout={keyboard.ensureVisible}
              testID="backup-password-confirmation"
            />

            {mismatchVisible && (
              <Animated.View style={mismatchFeedback.style} testID="backup-password-mismatch">
                <BackupPasswordNotice
                  language={language}
                  title={text.mismatch.title}
                  message={text.mismatch.message}
                  error
                />
              </Animated.View>
            )}

            <View style={styles.requirementsSlot}>
              {formatFeedback.displayMessage ? (
                <Animated.View style={formatFeedback.style}>
                  <AppText
                    language={language}
                    style={[styles.requirements, styles.invalidRequirements]}
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                    testID="backup-password-format-error"
                  >
                    {formatFeedback.displayMessage}
                  </AppText>
                </Animated.View>
              ) : (
                <AppText language={language} style={styles.requirements}>
                  {mismatchVisible ? text.mismatch.requirements : text.requirements}
                </AppText>
              )}
            </View>

            {!mismatchVisible && (
              <BackupPasswordNotice
                language={language}
                title={text.noticeTitle}
                message={text.noticeMessage}
              />
            )}
          </View>
        </View>

        <PrimaryButton
          language={language}
          label={text.generate}
          disabled={!validation.ready}
          onPress={() => {
            keyboard.dismiss();
            controller.generate();
          }}
          accessibilityHint={validation.ready ? copy.backupCreation.mockNotice : text.requirements}
          testID="backup-password-generate"
        />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/** 系统键盘的提供者只在口令页挂载，避免改变其他输入画面的键盘合同。 */
export default function BackupPasswordPage() {
  return (
    <KeyboardProvider preload={false}>
      <BackupPasswordContent />
    </KeyboardProvider>
  );
}
