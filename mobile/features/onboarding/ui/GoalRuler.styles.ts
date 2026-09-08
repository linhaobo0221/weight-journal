import { StyleSheet } from 'react-native';
import { goalRuler } from '@/features/onboarding/constants/goalRuler';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { colors } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

export function getGoalIndicatorPosition(width: number) {
  return { left: (width - 1) / 2 - measurementRuler.indicatorWidth / 2 };
}

export const styles = StyleSheet.create({
  viewport: { height: measurementRuler.height, overflow: 'hidden', alignSelf: 'stretch' },

  artwork: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },

  tile: {
    position: 'absolute',
    left: 0,
    top: measurementRuler.baseline - measurementRuler.tileHeight,
    height: measurementRuler.tileHeight,
    overflow: 'hidden',
  },

  tileArtwork: { display: 'flex', width: measurementRuler.tileSvgWidth },

  labelSlot: {
    position: 'absolute',
    left: 0,
    top: measurementRuler.labelTop,
    width: goalRuler.labelWidth,
    height: 16.5,
  },

  label: {
    width: goalRuler.labelWidth,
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
    top: measurementRuler.baseline - measurementRuler.indicatorHeight,
    display: 'flex',
  },
});
