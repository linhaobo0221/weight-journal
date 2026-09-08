import { View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardProvider } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackupPasswordKeyboard } from '@/features/settings/hooks/useBackupPasswordKeyboard';
import { useRestorePasswordController } from '@/features/settings/hooks/useRestorePasswordController';
import { BackupPasswordField } from '@/features/settings/ui/BackupPasswordField';
import { RestoreNotice } from '@/features/settings/ui/RestoreNotice';
import { RestoreSelectedImage } from '@/features/settings/ui/RestoreSelectedImage';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './RestorePasswordPage.styles';

function RestorePasswordContent() {
  const controller = useRestorePasswordController();

  const { language, copy, active, busy, invalid, flow } = controller;
  const text = copy.restoreBackup;

  const insets = useSafeAreaInsets();
  const keyboard = useBackupPasswordKeyboard(active);
  const error = useErrorMessageMotion(invalid ? text.password.errorTitle : null, active);

  const label = invalid ? text.password.retry : text.runtime.verify;

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="restore-password-page">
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
            subtitle={text.password.subtitle}
            backLabel={copy.common.back}
            disabled={!active || busy}
            onBack={() => {
              keyboard.dismiss();
              controller.selectAgain();
            }}
          />

          <View style={styles.body}>
            {controller.imageUri && (
              <RestoreSelectedImage
                uri={controller.imageUri}
                label={text.runtime.selectedImage}
                onError={flow.session.invalidateImage}
              />
            )}

            <BackupPasswordField
              language={language}
              label={text.password.label}
              placeholder={text.runtime.passwordPlaceholder}
              value={controller.password}
              invalid={invalid}
              errorHint={text.password.errorTitle}
              editable={active && !busy}
              inputRef={keyboard.passwordInput}
              returnKeyType="done"
              onChange={controller.change}
              onBlur={keyboard.ensureVisible}
              onSubmit={() => {
                keyboard.dismiss();
                controller.verify();
              }}
              onFocus={keyboard.focusInput}
              onFocusedLayout={keyboard.ensureVisible}
              testID="restore-password-input"
            />

            {error.displayMessage && (
              <Animated.View
                style={error.style}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                <RestoreNotice
                  language={language}
                  title={error.displayMessage}
                  message={text.password.errorMessage}
                  variant="error"
                />
              </Animated.View>
            )}

            <View style={styles.noteSlot}>
              <AppText language={language} style={styles.note}>
                {text.password.next}
              </AppText>
            </View>
          </View>
        </View>

        <PrimaryButton
          language={language}
          label={busy ? text.runtime.verifying : label}
          disabled={!active || busy || !controller.password}
          onPress={() => {
            keyboard.dismiss();
            controller.verify();
          }}
          testID="restore-verify-password"
        />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

export default function RestorePasswordPage() {
  return (
    <KeyboardProvider preload={false}>
      <RestorePasswordContent />
    </KeyboardProvider>
  );
}
