import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getTimeReadoutSize(scale: number, width: number) {
  // Five tabular characters at the Figma size; fit the real width at large system sizes.
  const fitScale = width > 0 ? Math.min(scale, width / 200) : scale;

  return { fontSize: 62 * fitScale, height: 87 * fitScale };
}

export const styles = StyleSheet.create({
  card: {
    minHeight: 142,
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 6.5,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
  },

  evening: { backgroundColor: colors.night },

  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, minHeight: 24 },

  iconSlot: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', top: 2 },

  icon: { display: 'flex', width: 20, height: 20 },

  label: { ...typography.body, color: colors.ink, flex: 1 },

  eveningLabel: { color: colors.nightMuted },

  readout: { marginTop: 6.5 },

  time: {
    padding: 0,
    fontFamily: fontFamilies.latin.regular,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlignVertical: 'center',
    textAlign: 'left',
    color: colors.ink,
  },

  eveningTime: { color: colors.white },
});
