import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
export const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.small,
    paddingBottom: spacing.page,
    gap: spacing.page,
  },
  heading: { gap: spacing.small },
  title: { ...typography.title, color: colors.ink },
  subtitle: { ...typography.body, color: colors.muted },
  card: {
    borderRadius: radii.card,
    backgroundColor: colors.white,
    padding: spacing.card,
    gap: spacing.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.regular,
  },
  label: { ...typography.body, color: colors.muted, flex: 1 },
  value: { ...typography.body, color: colors.ink, flexShrink: 1, textAlign: 'right' },
  status: { ...typography.label, color: colors.ink },
  notice: { ...typography.caption, color: colors.action },
});
