import { StyleSheet } from 'react-native';
import { rhythmChart } from '@/features/today/constants/rhythmChart';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  chart: { width: '100%' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { width: rhythmChart.labelWidth, alignItems: 'center' },
  value: { ...typography.label, color: colors.ink, textAlign: 'center' },
  label: {
    minHeight: 18,
    fontSize: 11,
    lineHeight: 15,
    color: colors.chartBlue,
    textAlign: 'center',
  },
  morning: { color: colors.action },
  plot: { height: rhythmChart.height },
});
