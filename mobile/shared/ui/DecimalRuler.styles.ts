import { StyleSheet } from 'react-native';
import { decimalRuler } from '@/shared/constants/decimalRuler';
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  viewport: { height: measurementRuler.height, overflow: 'hidden', alignSelf: 'stretch' },

  artwork: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },

  marks: {
    position: 'absolute',
    top: measurementRuler.baseline - measurementRuler.indicatorHeight,
    left: 0,
    right: 0,
    height: measurementRuler.indicatorHeight,
  },

  tile: {
    position: 'absolute',
    left: 0,
    top: measurementRuler.indicatorHeight - measurementRuler.tileHeight,
    height: measurementRuler.tileHeight,
    overflow: 'hidden',
  },

  tileArtwork: { display: 'flex', width: measurementRuler.tileSvgWidth },

  labelSlot: {
    position: 'absolute',
    left: 0,
    top: measurementRuler.labelTop,
    width: decimalRuler.labelWidth,
    height: 16.5,
  },

  label: {
    width: decimalRuler.labelWidth,
    height: 16.5,
    padding: 0,
    paddingTop: 1.5,
    fontFamily: fontFamilies.latin.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.rulerLabel,
    textAlign: 'center',
    includeFontPadding: false,
  },

  indicator: {
    position: 'absolute',
    top: 0,
    display: 'flex',
  },
});

export function getDecimalIndicatorPosition(width: number) {
  return { left: (width - 1) / 2 - measurementRuler.indicatorWidth / 2 };
}
