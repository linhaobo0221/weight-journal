import { StyleSheet, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  scroll: { flex: 1 },

  content: { paddingTop: 5, paddingHorizontal: 24 },

  back: { alignSelf: 'flex-start', paddingVertical: 4 },

  backLabel: { fontSize: 14, lineHeight: 20, color: colors.action },

  header: { marginTop: 7 },

  body: { marginTop: 16, gap: 16 },

  delete: { paddingVertical: 14, alignItems: 'center' },

  deleteLabel: { fontSize: 14, lineHeight: 20, color: colors.error, textAlign: 'center' },

  pressed: { opacity: 0.65 },

  disabled: { opacity: 0.35 },
});

export function contentEndSpace(space: number): ViewStyle {
  return { paddingBottom: space };
}
