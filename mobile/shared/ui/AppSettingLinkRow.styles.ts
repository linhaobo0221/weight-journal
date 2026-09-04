import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  inline: { borderBottomColor: colors.divider, borderBottomWidth: 1, minHeight: 56 },
  inset: { minHeight: 56, gap: 12, paddingVertical: 8, paddingHorizontal: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 18, height: 64, paddingHorizontal: 16 },
  label: { color: colors.textPrimary, fontSize: 15, letterSpacing: 0, lineHeight: 22 },
  shrink: { flexShrink: 1 },
  valueGroup: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  inlineValueGroup: { gap: 8 },
  value: { color: colors.brand, fontSize: 13, lineHeight: 18 },
  inlineValue: { color: colors.brandText, fontSize: 15, letterSpacing: 0, lineHeight: 22 },
  insetValue: { flexShrink: 1, textAlign: 'right' },
  cardValue: { color: colors.textSecondary },
  pressed: { opacity: 0.72 },
  inlinePressed: { opacity: 0.64 },
});
