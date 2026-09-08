import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    backgroundColor: colors.peach,
    paddingHorizontal: spacing.card,
    paddingTop: 13,
    paddingBottom: 10,
  },

  heading: { flexDirection: 'row', alignItems: 'center', height: 44 },

  greeting: { ...typography.greeting, color: colors.ink, flex: 1 },

  badgeBox: { width: 95, height: 24, justifyContent: 'center', marginTop: 2 },

  badge: { ...typography.languageBadge, color: colors.action, textAlign: 'right' },

  descriptionBox: { marginTop: 3, height: 42, justifyContent: 'center' },

  description: { ...typography.body, color: colors.muted },
});
