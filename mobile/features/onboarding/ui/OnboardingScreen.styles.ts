import { StyleSheet } from 'react-native';

import { spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },

  content: { flexGrow: 1, paddingTop: spacing.small, paddingHorizontal: spacing.page },

  spacer: { flexGrow: 1, paddingTop: spacing.page },

  footer: { gap: spacing.small },
});
