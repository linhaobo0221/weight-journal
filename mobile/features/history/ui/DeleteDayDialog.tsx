import { Modal, Pressable, ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppPrivacyBoundary } from '@/shared/ui/AppPrivacyBoundary';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { useDeleteDialogMotion } from '../hooks/useDeleteDialogMotion';
import { overlayContent, styles } from './DeleteDayDialog.styles';

type Props = {
  open: boolean;
  active: boolean;
  busy: boolean;
  canDelete: boolean;
  language: AppLanguage;
  copy: Translations['history'];
  date: string;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  onClosed: () => void;
};

export function DeleteDayDialog({
  open,
  active,
  busy,
  canDelete,
  language,
  copy,
  date,
  error,
  onConfirm,
  onCancel,
  onClosed,
}: Props) {
  const transition = useDeleteDialogMotion(open, active, onClosed);
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={transition.visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={busy ? undefined : onCancel}
    >
      <AppPrivacyBoundary scope="surface" testID="history-delete-background-blur">
        <View style={styles.overlay} accessibilityViewIsModal>
          <Animated.View pointerEvents="none" style={[styles.scrim, transition.overlayStyle]} />

          <ScrollView
            contentContainerStyle={overlayContent(insets)}
            alwaysBounceVertical={false}
            contentInsetAdjustmentBehavior="never"
          >
            <Animated.View
              style={[styles.dialog, transition.dialogStyle]}
              testID="history-delete-dialog"
            >
              <View style={styles.titleSlot}>
                <AppText
                  language={language}
                  weight="bold"
                  accessibilityRole="header"
                  style={styles.title}
                >
                  {copy.deleteTitle}
                </AppText>
              </View>

              <View style={styles.subtitleSlot}>
                <AppText language={language} style={styles.subtitle}>
                  {copy.deleteSubtitle.replace('{date}', date)}
                </AppText>
              </View>

              <View style={styles.descriptionSlot}>
                <AppText language={language} style={styles.description}>
                  {copy.deleteDescription.replace('{date}', date.replaceAll(' ', ''))}
                </AppText>
              </View>

              <View style={styles.actions}>
                <InlineErrorNotice
                  language={language}
                  message={error}
                  active={active}
                  testID="history-delete-error"
                />

                <PrimaryButton
                  language={language}
                  tone="danger"
                  label={busy ? copy.deleting : copy.confirmDelete}
                  disabled={!open || !canDelete}
                  onPress={onConfirm}
                  testID="history-confirm-delete"
                />

                <Pressable
                  onPress={onCancel}
                  disabled={busy || !open}
                  accessibilityRole="button"
                  accessibilityLabel={copy.cancel}
                  accessibilityState={{ disabled: busy || !open }}
                  style={({ pressed }) => [
                    styles.cancel,
                    pressed && styles.pressed,
                    busy && styles.disabled,
                  ]}
                  testID="history-cancel-delete"
                >
                  <AppText language={language} weight="medium" style={styles.cancelLabel}>
                    {copy.cancel}
                  </AppText>
                </Pressable>
              </View>
            </Animated.View>
          </ScrollView>
        </View>
      </AppPrivacyBoundary>
    </Modal>
  );
}
