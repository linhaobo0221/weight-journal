import { StyleSheet } from 'react-native';
import { colors, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },

  content: {
    paddingTop: spacing.small,
    paddingHorizontal: spacing.page,
    paddingBottom: 28,
    gap: spacing.section,
  },

  withFooter: { flexGrow: 1, justifyContent: 'space-between' },

  body: { marginTop: spacing.regular, gap: spacing.regular },
});
