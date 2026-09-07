import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

/** Keep the large measurement legible without cropping the native readout at larger text sizes. */
export function getNumberSize(fontScale: number) {
  const scale = Math.max(1, Math.min(fontScale, 1.5));
  return { width: 122 * scale, height: 90 * scale };
}

export const styles = StyleSheet.create({
  card: {
    minHeight: 284,
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
  heading: {
    minHeight: 24,
    justifyContent: 'center',
  },
  label: { ...typography.body, color: colors.muted, flexShrink: 1 },
  readout: {
    marginTop: spacing.section,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingLeft: 18,
  },
  number: {
    fontFamily: fontFamilies.latin.regular,
    fontSize: 64,
    lineHeight: 90,
    color: colors.ink,
    textAlign: 'right',
    includeFontPadding: false,
    padding: 0,
    textAlignVertical: 'center',
  },
  unit: { width: 55, fontSize: 19, lineHeight: 27, marginTop: 17, color: colors.muted },
  ruler: { marginTop: 25 },
});
