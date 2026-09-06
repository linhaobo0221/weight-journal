import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';
export const styles = StyleSheet.create({
  cards: { marginTop: spacing.page, gap: spacing.card },
  note: { marginTop: 38, ...typography.caption, color: colors.muted },
});
