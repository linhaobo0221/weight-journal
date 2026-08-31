import { Modal, Pressable, View } from 'react-native';

import type { HistoryDeleteDialogMode } from '@/features/history/hooks/useDeleteHistoryDay';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { useReduceMotionEnabled } from '@/shared/hooks/useReduceMotionEnabled';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryDeleteDialog.styles';

type HistoryDeleteDialogProps = {
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  fonts: LocalizedFontFamilies;
  isDeleting: boolean;
  mode: HistoryDeleteDialogMode | null;
  onConfirm: () => void;
  onDismiss: () => void;
  title: string;
};

/** A15-owned confirmation surface that follows the app's light visual language. */
export function HistoryDeleteDialog({
  body,
  cancelLabel,
  confirmLabel,
  fonts,
  isDeleting,
  mode,
  onConfirm,
  onDismiss,
  title,
}: HistoryDeleteDialogProps) {
  const reduceMotionEnabled = useReduceMotionEnabled();
  const isConfirmation = mode === 'confirmation';

  return (
    <Modal
      animationType={reduceMotionEnabled ? 'none' : 'fade'}
      onRequestClose={onDismiss}
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      visible={mode !== null}
    >
      <View style={styles.modalRoot}>
        <Pressable
          accessible={false}
          disabled={isDeleting}
          onPress={onDismiss}
          style={styles.backdrop}
        />
        <View accessibilityViewIsModal style={styles.dialog}>
          <View style={styles.copy}>
            <ScriptAwareText
              accessibilityRole="header"
              fonts={fonts}
              style={styles.title}
              weight="bold"
            >
              {title}
            </ScriptAwareText>
            <ScriptAwareText fonts={fonts} style={styles.body}>
              {body}
            </ScriptAwareText>
          </View>

          <View style={styles.actions}>
            {isConfirmation ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isDeleting }}
                disabled={isDeleting}
                onPress={onDismiss}
                style={({ pressed }) => [
                  styles.button,
                  styles.cancelButton,
                  pressed && styles.buttonPressed,
                  isDeleting && styles.buttonDisabled,
                ]}
                testID="history-detail.delete-dialog.cancel"
              >
                <ScriptAwareText fonts={fonts} style={styles.cancelLabel} weight="medium">
                  {cancelLabel}
                </ScriptAwareText>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isDeleting }}
              disabled={isDeleting}
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.button,
                isConfirmation ? styles.deleteButton : styles.dismissButton,
                !isConfirmation && styles.fullWidthButton,
                pressed && styles.buttonPressed,
                isDeleting && styles.buttonDisabled,
              ]}
              testID={
                isConfirmation
                  ? 'history-detail.delete-dialog.confirm'
                  : 'history-detail.delete-dialog.dismiss-error'
              }
            >
              <ScriptAwareText fonts={fonts} style={styles.confirmLabel} weight="medium">
                {confirmLabel}
              </ScriptAwareText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
