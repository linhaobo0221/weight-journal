import { StyleSheet, type ViewStyle } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },
  loading: { ...typography.body, color: colors.muted },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.small,
    gap: spacing.regular,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  titleGroup: { width: 190, flexShrink: 1, minHeight: 64, gap: spacing.micro },
  titleSlot: { width: 180, maxWidth: '100%', minHeight: 40, justifyContent: 'center' },
  title: { ...typography.title, color: colors.ink },
  dateSlot: { minHeight: 20, justifyContent: 'center' },
  date: { ...typography.caption, color: colors.muted },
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
  badgeLabelSlot: { width: '100%', minHeight: 18, justifyContent: 'center' },
  badgeLabel: { ...typography.progress, color: colors.ink, textAlign: 'center' },
});

export function getScrollContentStyle(endSpace: number): ViewStyle {
  return { paddingBottom: endSpace };
}
