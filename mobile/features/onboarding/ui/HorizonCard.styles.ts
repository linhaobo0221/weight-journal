import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  art: StyleSheet.absoluteFill,

  card: {
    height: 322,
    backgroundColor: colors.peach,
    borderRadius: radii.horizon,
    overflow: 'hidden',
    paddingHorizontal: spacing.page,
    paddingTop: spacing.page,
    paddingBottom: 26,
    justifyContent: 'space-between',
  },

  morning: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  evening: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  morningLabel: { ...typography.caption, width: 120, flexShrink: 1, color: colors.ink },

  morningTime: { ...typography.caption, width: 94, color: colors.muted, textAlign: 'right' },

  eveningLabel: { ...typography.caption, width: 120, flexShrink: 1, color: colors.white },

  eveningTime: { ...typography.caption, width: 94, color: colors.nightMuted, textAlign: 'right' },
});
