/** 节律图沿用 Figma 几何：已有记录分别显示点，三条真实记录齐全才连线。 */
export const rhythmChart = {
  height: 26,
  labelWidth: 52,
  pointRadius: 4,
  lineWidth: 2,
  centerY: 14,
  verticalSpan: 16,
  // 缺测状态的参考范围为 62.5 到 62.1 kg，仍使用同一条 16 像素绘图带。
  partialReferenceRangeGrams: 400,
  maxSlope: 0.16,
} as const;
