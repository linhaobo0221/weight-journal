import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    minHeight: 112,
    borderRadius: radii.card,
    backgroundColor: colors.peach,
    paddingHorizontal: spacing.card,
    paddingTop: 13,
    paddingBottom: 10,
  },
  heading: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  greeting: { ...typography.greeting, color: colors.ink, flex: 1 },
  badgeBox: { maxWidth: '32%', minHeight: 24, justifyContent: 'center', paddingTop: 2 },
  badge: { ...typography.languageBadge, color: colors.action, textAlign: 'right' },
  descriptionBox: { marginTop: 3, minHeight: 42, justifyContent: 'center' },
  description: { ...typography.body, color: colors.muted },
});
