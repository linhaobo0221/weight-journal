import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  track: { borderRadius: radii.full },

  summary: { height: 5, backgroundColor: colors.white },

  detail: { height: 6, backgroundColor: colors.line },

  fill: { height: '100%', borderRadius: radii.full, backgroundColor: colors.action },
});

export function fillWidth(percent: number): ViewStyle {
  return { width: `${percent}%` };
}
