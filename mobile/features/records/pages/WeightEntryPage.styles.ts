import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  evening: { backgroundColor: colors.mist },
  scroll: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.page,
    paddingTop: 22,
    paddingBottom: spacing.regular,
    gap: spacing.small,
  },
  localOnlySlot: { minHeight: 18, justifyContent: 'center' },
  localOnly: { ...typography.progress, textAlign: 'center', color: colors.muted },
  loading: { ...typography.body, color: colors.muted, textAlign: 'center' },
});
