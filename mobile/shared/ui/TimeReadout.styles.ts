import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 18,
    paddingBottom: 6.5,
    borderRadius: radii.horizon,
    backgroundColor: colors.peach,
  },

  evening: { backgroundColor: colors.night },

  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },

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

export function getTimeReadoutSize(fontScale: number) {
  // 62 号数字只跟随系统字号倍率；保留 87 高的原生居中区域，不设置段落行高。
  return { fontSize: 62 * fontScale, height: 87 * fontScale };
}
