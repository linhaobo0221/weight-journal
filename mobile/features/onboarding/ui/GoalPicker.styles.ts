import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  card: {
    minHeight: 340,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
    paddingTop: spacing.page,
    paddingHorizontal: spacing.card,
    paddingBottom: 14,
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
    alignSelf: 'stretch',
    marginTop: 10,
    gap: 10,
  },
  number: {
    fontFamily: fontFamilies.latin.regular,
    color: colors.ink,
    includeFontPadding: false,
    textAlign: 'right',
    textAlignVertical: 'center',
    padding: 0,
  },
  unit: { width: 55, fontSize: 19, lineHeight: 27, color: colors.muted, marginTop: 17 },
  ruler: { marginTop: spacing.small, alignSelf: 'stretch' },
});
