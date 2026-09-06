import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  art: StyleSheet.absoluteFill,
  card: {
    height: 322,
    backgroundColor: colors.peach,
    borderRadius: radii.horizon,
    overflow: 'hidden',
  },
  morning: {
    position: 'absolute',
    top: spacing.page,
    left: spacing.page,
    right: spacing.page,
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  evening: {
    position: 'absolute',
    bottom: 26,
    left: spacing.page,
    right: spacing.page,
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  morningLabel: { ...typography.caption, color: colors.ink },
  morningTime: { ...typography.caption, color: colors.muted },
  eveningLabel: { ...typography.caption, color: colors.white },
  eveningTime: { ...typography.caption, color: colors.nightMuted },
});
