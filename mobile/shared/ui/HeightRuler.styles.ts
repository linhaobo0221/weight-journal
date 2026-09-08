import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import { measurementRuler } from '@/shared/constants/measurementRuler';
import { fontFamilies } from '@/shared/utils/fontRuns';

export const styles = StyleSheet.create({
  viewport: { height: measurementRuler.height, overflow: 'hidden' },

  artwork: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },

  track: { position: 'absolute', top: 0, height: measurementRuler.height },

  ticks: { width: '100%', height: measurementRuler.baseline, overflow: 'hidden' },

  // 边界刻度仅由下一图块绘制一次，保持 35% 透明度。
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

export function getTrackPosition({
  width,
  minCm,
  maxCm,
}: Readonly<{ width: number; minCm: number; maxCm: number }>): ViewStyle {
  return {
    left: (width - 1) / 2 - measurementRuler.strokeInset,
    width: (maxCm - minCm) * measurementRuler.tickWidth + measurementRuler.strokeInset * 2,
  };
}

export function getTilePosition(index: number): ViewStyle {
  return { left: index * measurementRuler.tileWidth };
}

export function getLabelPosition({
  heightCm,
  minCm,
}: Readonly<{ heightCm: number; minCm: number }>): TextStyle {
  return {
    left:
      (heightCm - minCm) * measurementRuler.tickWidth +
      measurementRuler.strokeInset -
      measurementRuler.labelWidth / 2,
  };
}

export function getIndicatorPosition(width: number): ViewStyle {
  return { left: (width - 1) / 2 - measurementRuler.indicatorWidth / 2 };
}
