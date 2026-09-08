import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  comparisonSlot: { paddingVertical: 1.5, marginBottom: 9 },

  comparison: { fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'right' },

  statistics: { marginTop: 14 },
});
