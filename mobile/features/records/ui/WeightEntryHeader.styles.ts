import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: {
    minHeight: 52,
    marginTop: spacing.small,
    marginHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  back: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  titleSlot: { width: 210, flexShrink: 1, minHeight: 28, justifyContent: 'center' },

  title: { fontSize: 18, lineHeight: 25, textAlign: 'center', color: colors.ink },

  unitSlot: { width: 44, minHeight: 24, justifyContent: 'center' },

  unit: { ...typography.body, color: colors.muted, textAlign: 'center' },

  pressed: { backgroundColor: colors.line },

  disabled: { opacity: 0.5 },
});
