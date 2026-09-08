import { StyleSheet } from 'react-native';
import { spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },

  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.small,
    paddingBottom: spacing.page,
  },

  body: { marginTop: spacing.regular, gap: spacing.regular },

  footer: { marginTop: 14 },
});
