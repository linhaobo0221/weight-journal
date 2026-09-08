import { StyleSheet } from 'react-native';
import { timeWheel } from '@/shared/constants/timeWheel';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  slot: { position: 'absolute', top: 0, left: 0, right: 0, height: timeWheel.itemHeight },

  number: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    padding: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
    // 不设置段落行高，由原生输入控件保持字形垂直居中。
    fontSize: timeWheel.fontSize,
  },

  regular: { fontFamily: fontFamilies.latin.regular },

  medium: { fontFamily: fontFamilies.latin.medium },
});
