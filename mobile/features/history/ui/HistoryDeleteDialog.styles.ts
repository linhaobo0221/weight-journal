import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.modalBackdrop,
  },
  body: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  button: {
    alignItems: 'center',
    borderRadius: 14,
    flex: 1,
    height: 48,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.48,
  },
  buttonPressed: {
    opacity: 0.78,
  },
  cancelButton: {
    backgroundColor: colors.controlSubtle,
  },
  cancelLabel: {
    color: colors.brandText,
    fontSize: 15,
    lineHeight: 22,
  },
  confirmLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  copy: {
    gap: 8,
  },
  deleteButton: {
    backgroundColor: colors.changeAccent,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderColor: colors.tabBorder,
    borderRadius: 24,
    borderWidth: 1,
    boxShadow: '0px 18px 48px -8px rgba(13, 42, 36, 0.2)',
    gap: 24,
    maxWidth: 360,
    padding: 24,
    width: '100%',
  },
  dismissButton: {
    backgroundColor: colors.action,
  },
  fullWidthButton: {
    flex: 0,
    width: '100%',
  },
  modalRoot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    letterSpacing: -0.1,
    lineHeight: 28,
  },
});
