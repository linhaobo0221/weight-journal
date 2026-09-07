import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },
  loading: { ...typography.body, color: colors.muted },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.small,
    paddingBottom: spacing.card,
    gap: spacing.regular,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  titleGroup: { flex: 1, minHeight: 64, gap: spacing.micro },
  title: { ...typography.title, color: colors.ink },
  date: { ...typography.caption, color: colors.muted, minHeight: 20 },
  badge: {
    width: 146,
    minHeight: 32,
    paddingHorizontal: spacing.small,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: { ...typography.progress, color: colors.ink, textAlign: 'center' },
});
