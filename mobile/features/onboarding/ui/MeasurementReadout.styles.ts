import { StyleSheet } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  readout: { alignSelf: 'stretch', justifyContent: 'center' },

  row: { flexDirection: 'row', alignItems: 'baseline' },

  side: { flex: 1, paddingRight: spacing.small },

  number: {
    padding: 0,
    fontFamily: fontFamilies.latin.regular,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlign: 'center',
    color: colors.ink,
    // 由原生文本控件测量字体高度，使 Yoga 布局基线与可见字形基线一致。
  },

  unit: { flex: 1, paddingLeft: spacing.small, fontSize: 19, color: colors.muted },
});

export function getReadoutSize(fontScale: number) {
  return { height: 90 * Math.max(1, Math.min(fontScale, 1.5)) };
}
