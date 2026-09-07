/** Figma rhythm frames: show available points, and connect only three real measurements. */
export const rhythmChart = {
  height: 26,
  labelWidth: 52,
  pointRadius: 4,
  lineWidth: 2,
  centerY: 14,
  verticalSpan: 16,
  // The partial-state reference falls from 62.5 to 62.1 kg within the same 16-pixel band.
  partialReferenceRangeGrams: 400,
  maxSlope: 0.16,
} as const;
