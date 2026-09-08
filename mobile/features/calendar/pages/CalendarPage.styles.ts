import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  scroll: { flex: 1 },

  content: { paddingTop: spacing.small, paddingHorizontal: spacing.page },

  period: { marginTop: 15 },

  body: { marginTop: 10 },

  previous: { ...StyleSheet.absoluteFill },
});

export function contentEndSpace(space: number): ViewStyle {
  return { paddingBottom: space };
}
