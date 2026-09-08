import { StyleSheet } from 'react-native';
import { rhythmChart } from '@/features/today/constants/rhythmChart';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  chart: { width: '100%' },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  column: { width: rhythmChart.labelWidth },

  valueSlot: { justifyContent: 'center' },

  labelSlot: { paddingVertical: 1.5, justifyContent: 'center' },

  value: { ...typography.label, color: colors.ink, textAlign: 'center' },

  label: {
    fontSize: 11,
    lineHeight: 15,
    color: colors.chartBlue,
    textAlign: 'center',
  },

  morning: { color: colors.action },

  plot: { height: rhythmChart.height },
});
