import { StyleSheet } from 'react-native';

import { type FontScript, type FontWeight, fontFamilies } from '@/shared/utils/fontRuns';

export function getFontStyle(script: FontScript, weight: FontWeight) {
  return { fontFamily: fontFamilies[script][weight] };
}

export const styles = StyleSheet.create({
  text: { includeFontPadding: false, letterSpacing: 0 },
});
