import { StyleSheet } from 'react-native';
import { reminderToggle } from '@/features/onboarding/constants/reminderToggle';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  row: {
    height: 64,
    padding: spacing.regular,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.regular,
    backgroundColor: colors.white,
  },

  labelSlot: { width: 125, height: 24, justifyContent: 'center' },

  label: { ...typography.body, color: colors.ink },

  track: { width: reminderToggle.width, height: reminderToggle.height, borderRadius: radii.full },

  thumb: {
    position: 'absolute',
    left: 0,
    top: reminderToggle.inset,
    height: reminderToggle.thumb,
    borderRadius: radii.full,
    backgroundColor: colors.white,
  },
});
