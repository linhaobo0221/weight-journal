import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
export const styles = StyleSheet.create({
  local: {
    minHeight: 162,
    borderRadius: radii.card,
    backgroundColor: colors.sage,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 28,
    gap: 21,
  },
  device: { display: 'flex', width: 76, height: 106 },
  localCopy: { flex: 1, gap: 22 },
  localTitle: { fontSize: 22, lineHeight: 31, color: colors.ink },
  localDescription: { ...typography.progress, color: colors.muted },
  promises: { gap: 14, marginTop: spacing.card },
  promise: {
    minHeight: 82,
    borderRadius: radii.button,
    backgroundColor: colors.white,
    flexDirection: 'row',
    gap: 13,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 17,
  },
  index: { width: 35, ...typography.caption, color: colors.action, paddingTop: 8 },
  promiseCopy: { flex: 1, gap: 14 },
  promiseTitle: { fontSize: 15, lineHeight: 21, color: colors.ink },
  promiseBody: { ...typography.progress, color: colors.muted },
});
