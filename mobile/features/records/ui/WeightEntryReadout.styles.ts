import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getReadoutTypography(
  value: string,
  width: number,
  fontScale: number,
  invalid: boolean,
) {
  const scale = Math.min(Math.max(fontScale, 1), 1.5);
  // Reserve unit and caret space; actual text measurement owns the input's intrinsic width.
  const ems = [...(value || '—')].reduce(
    (sum, digit) => sum + (digit === '.' ? 0.3 : digit === '—' ? 1 : 0.66),
    0,
  );
  const baseSize = invalid && value.length === 5 ? 64 : 88;
  const fontSize = Math.min(baseSize * scale, Math.max(40, (width - 58 * scale) / ems));
  return { fontSize, lineHeight: 104 * scale };
}

export const styles = StyleSheet.create({
  readout: { minHeight: 274, alignItems: 'center', gap: spacing.small },
  period: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
  },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  periodText: { ...typography.body, color: colors.ink },
  date: { ...typography.caption, minHeight: 20, color: colors.muted, textAlign: 'center' },
  valueRow: {
    width: '100%',
    minHeight: 112,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.small,
  },
  inputBox: { position: 'relative', paddingRight: 6, flexShrink: 1 },
  measure: { color: 'transparent', opacity: 0 },
  input: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    padding: 0,
    paddingRight: 6,
    fontFamily: fontFamilies.latin.regular,
    letterSpacing: 0,
    includeFontPadding: false,
    color: colors.ink,
    textAlign: 'left',
    textAlignVertical: 'center',
  },
  unit: { fontSize: 22, lineHeight: 31, color: colors.muted },
  previous: {
    minHeight: 32,
    minWidth: 202,
    maxWidth: '100%',
    paddingHorizontal: spacing.medium,
    paddingVertical: 7,
    backgroundColor: colors.paper,
    borderRadius: radii.full,
    justifyContent: 'center',
  },
  previousText: { ...typography.progress, color: colors.muted, textAlign: 'center' },
  hint: { ...typography.progress, minHeight: 20, color: colors.muted, textAlign: 'center' },
  errorBackground: { minWidth: 244, backgroundColor: colors.errorBackground },
  error: { color: colors.error },
  notice: { alignSelf: 'stretch' },
});
