import { StyleSheet } from 'react-native';
import { timeWheel } from '@/features/onboarding/constants/timeWheel';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  slot: { position: 'absolute', top: 0, left: 0, right: 0 },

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
  },

  regular: { fontFamily: fontFamilies.latin.regular },

  medium: { fontFamily: fontFamilies.latin.medium },
});

export function getItemSize(scale: number) {
  return { height: timeWheel.itemHeight * scale };
}

export function getNumberSize(scale: number) {
  // 固定段落行高会使 UITextField 字形偏离原生垂直中心，因此不设置 lineHeight。
  return { fontSize: timeWheel.fontSize * scale };
}
