import { StyleSheet } from 'react-native';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  noteSlot: { paddingVertical: 2 },

  note: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
