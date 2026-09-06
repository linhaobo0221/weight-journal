import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getGoalNumberSize(fontScale: number, characterCount: number) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));
  // Preserve the four-character Figma readout and make room for converted unit values.
  return { width: (154 + Math.max(0, characterCount - 4) * 40) * scale, height: 90 * scale };
}
export const styles = StyleSheet.create({
  card: {
    minHeight: 298,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
    paddingTop: spacing.page,
    paddingHorizontal: spacing.card,
    paddingBottom: 21,
    alignItems: 'center',
  },
  emblem: { display: 'flex', width: 84, height: 72 },
  label: {
    ...typography.body,
    color: colors.muted,
    marginTop: 17,
    paddingVertical: 2,
    minHeight: 24,
    textAlign: 'center',
  },
  readout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    gap: 10,
    maxWidth: '100%',
  },
  number: {
    fontFamily: fontFamilies.latin.regular,
    fontSize: 64,
    lineHeight: 90,
    color: colors.ink,
    includeFontPadding: false,
    textAlign: 'right',
    padding: 0,
    flexShrink: 1,
  },
  unit: { fontSize: 19, lineHeight: 27, color: colors.muted, marginTop: 17 },
  edit: { minHeight: 24, minWidth: 44, justifyContent: 'center', marginTop: 16 },
  editText: { ...typography.caption, color: colors.action, textAlign: 'center' },
  error: {
    ...typography.caption,
    color: colors.action,
    marginTop: spacing.medium,
    alignSelf: 'stretch',
  },
});
