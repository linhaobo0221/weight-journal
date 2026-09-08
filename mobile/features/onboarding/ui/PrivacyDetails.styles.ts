import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  local: {
    borderRadius: radii.card,
    backgroundColor: colors.sage,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 27,
    gap: 21,
  },

  device: { display: 'flex', width: 76, height: 106 },

  localCopy: { flex: 1, paddingTop: 3, gap: 15 },

  localTitleBox: { marginRight: 5, paddingVertical: 1.5, justifyContent: 'center' },

  localTitle: { fontSize: 22, lineHeight: 31, color: colors.ink },

  localDescriptionBox: { marginRight: 2, paddingVertical: 3.5, justifyContent: 'center' },

  localDescription: { ...typography.progress, color: colors.muted },

  promises: { gap: 14, marginTop: spacing.card },

  promise: {
    borderRadius: radii.button,
    backgroundColor: colors.white,
    flexDirection: 'row',
    gap: 13,
    paddingHorizontal: 18,
    paddingTop: 11,
    paddingBottom: 14,
  },

  indexBox: { width: 35, height: 24, marginTop: 8, justifyContent: 'center' },

  index: { ...typography.caption, color: colors.action },

  promiseCopy: { flex: 1, gap: 8 },

  promiseTitleBox: { paddingVertical: 3, justifyContent: 'center' },

  promiseTitle: { fontSize: 15, lineHeight: 21, color: colors.ink },

  promiseBodyBox: { paddingVertical: 2.5, justifyContent: 'center' },

  promiseBody: { ...typography.progress, color: colors.muted },
});
