import { StyleSheet } from 'react-native';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  action: { alignSelf: 'stretch', paddingVertical: 3 },

  text: { ...typography.body, color: colors.action },

  pressed: { color: colors.actionPressed },

  cancelSlot: { paddingVertical: 1 },

  cancelText: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
