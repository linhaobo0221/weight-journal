import { StyleSheet } from 'react-native';
import { timeWheel } from '@/features/onboarding/constants/timeWheel';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getItemSize(scale: number) {
  return { height: timeWheel.itemHeight * scale };
}

export function getNumberSize(scale: number) {
  // A paragraph lineHeight shifts UITextField glyphs away from its native vertical center.
  return { fontSize: timeWheel.fontSize * scale };
}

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
