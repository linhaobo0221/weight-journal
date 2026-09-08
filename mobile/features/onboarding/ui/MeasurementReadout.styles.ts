import { StyleSheet } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  readout: { alignSelf: 'stretch', flexGrow: 0, height: 90 },

  readoutContent: { flexGrow: 1, alignItems: 'center' },

  row: { flexDirection: 'row', alignItems: 'baseline', flexGrow: 1 },

  // 沿用左右共 80 的单位留白；超宽数字横向查看，不缩字挤占两侧空间。
  side: { flex: 1, minWidth: 40, paddingRight: spacing.small },

  number: {
    fontSize: 64,
    padding: 0,
    fontFamily: fontFamilies.latin.regular,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlign: 'center',
    color: colors.ink,
    // 由原生文本控件测量字体高度，使 Yoga 布局基线与可见字形基线一致。
  },

  unit: { flex: 1, minWidth: 40, paddingLeft: spacing.small, fontSize: 19, color: colors.muted },
});
