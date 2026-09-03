import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: { gap: 2, paddingBottom: 12 },
  setup: { borderBottomColor: colors.divider, borderBottomWidth: 1 },
  settings: { paddingHorizontal: 16 },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    minHeight: 44,
  },
  label: { color: colors.textPrimary, flexShrink: 1, fontSize: 15, lineHeight: 22 },
  valueGroup: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: 8 },
  value: {
    color: colors.brandText,
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'right',
  },
  privacy: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  pressed: { opacity: 0.72 },
});
