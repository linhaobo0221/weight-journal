import { StyleSheet } from 'react-native';
import { heightRuler } from '@/features/onboarding/constants/heightRuler';
import { heightRange } from '@/features/onboarding/model/height';
import { colors } from '@/shared/constants/designTokens';
import { fontFamilies } from '@/shared/utils/fontRuns';

const trackWidth = (heightRange.max - heightRange.min) * heightRuler.tickWidth + 1.5;

export function getTrackPosition(width: number) {
  return { left: (width - 1) / 2 - heightRuler.strokeInset };
}

export function getTilePosition(index: number) {
  return { left: index * heightRuler.tileWidth };
}

export function getLabelPosition(cm: number) {
  return {
    left:
      (cm - heightRange.min) * heightRuler.tickWidth +
      heightRuler.strokeInset -
      heightRuler.labelWidth / 2 -
      0.5,
  };
}

export function getIndicatorPosition(width: number) {
  return { left: (width - 1) / 2 - 1 };
}

export function getPointerPosition(width: number) {
  return { left: (width - 1) / 2 - 13.4142 / 2 };
}

export const styles = StyleSheet.create({
  viewport: { height: heightRuler.height, overflow: 'hidden' },
  artwork: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  track: { position: 'absolute', top: 0, width: trackWidth, height: heightRuler.height },
  ticks: { width: trackWidth, height: heightRuler.tileHeight, overflow: 'hidden' },
  tile: { position: 'absolute', top: 0, display: 'flex' },
  label: {
    position: 'absolute',
    top: heightRuler.labelTop,
    width: heightRuler.labelWidth,
    paddingTop: 1.5,
    fontFamily: fontFamilies.latin.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.rulerLabel,
    textAlign: 'center',
    includeFontPadding: false,
  },
  indicator: { position: 'absolute', top: 0, display: 'flex' },
  pointer: { position: 'absolute', top: 43.58579, display: 'flex' },
});
