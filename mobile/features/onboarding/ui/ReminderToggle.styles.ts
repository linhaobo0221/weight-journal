import { StyleSheet } from 'react-native';
import { reminderToggle } from '@/features/onboarding/constants/reminderToggle';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    paddingHorizontal: spacing.regular,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.regular,
    backgroundColor: colors.white,
  },
  label: { flex: 1, ...typography.body, color: colors.ink },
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
