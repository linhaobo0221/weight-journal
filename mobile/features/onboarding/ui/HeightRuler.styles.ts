import { StyleSheet } from 'react-native';
import { measurementRuler } from '@/features/onboarding/constants/measurementRuler';
import { heightRange } from '@/features/onboarding/model/height';
import { colors } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

const trackWidth =
  (heightRange.max - heightRange.min) * measurementRuler.tickWidth +
  measurementRuler.strokeInset * 2;

export function getTrackPosition(width: number) {
  return { left: (width - 1) / 2 - measurementRuler.strokeInset };
}

export function getTilePosition(index: number) {
  return { left: index * measurementRuler.tileWidth };
}

export function getLabelPosition(cm: number) {
  return {
    left:
      (cm - heightRange.min) * measurementRuler.tickWidth +
      measurementRuler.strokeInset -
      measurementRuler.labelWidth / 2,
  };
}

export function getIndicatorPosition(width: number) {
  return { left: (width - 1) / 2 - measurementRuler.indicatorWidth / 2 };
}

export const styles = StyleSheet.create({
  viewport: { height: measurementRuler.height, overflow: 'hidden' },

  artwork: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },

  track: { position: 'absolute', top: 0, width: trackWidth, height: measurementRuler.height },

  ticks: { width: trackWidth, height: measurementRuler.baseline, overflow: 'hidden' },

  // A boundary tick belongs only to the next tile, preserving its 35% opacity.
  tile: {
    position: 'absolute',
    bottom: 0,
    width: measurementRuler.tileWidth,
    height: measurementRuler.tileHeight,
    overflow: 'hidden',
  },

  lastTile: { width: measurementRuler.tileSvgWidth },

  tileArtwork: { display: 'flex' },

  label: {
    position: 'absolute',
    top: measurementRuler.labelTop,
    width: measurementRuler.labelWidth,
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
