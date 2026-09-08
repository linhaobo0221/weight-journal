import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },

  evening: { backgroundColor: colors.mist },

  scroll: { flex: 1 },

  content: {
    paddingHorizontal: spacing.page,
    paddingTop: 22,
    gap: spacing.small,
  },

  localOnlySlot: { width: '100%', minHeight: 18, justifyContent: 'center' },

  localOnly: { ...typography.progress, textAlign: 'center', color: colors.muted },

  loading: { ...typography.body, color: colors.muted, textAlign: 'center' },
});

export function getScrollContentStyle(endSpace: number): ViewStyle {
  return { flexGrow: 1, paddingBottom: endSpace };
}
