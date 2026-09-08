import { StyleSheet, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  scroll: { flex: 1 },

  content: { paddingTop: 8, paddingHorizontal: 24 },

  body: { marginTop: 24, gap: 12 },

  previous: { ...StyleSheet.absoluteFill },
});

export function contentEndSpace(space: number): ViewStyle {
  return { paddingBottom: space };
}
