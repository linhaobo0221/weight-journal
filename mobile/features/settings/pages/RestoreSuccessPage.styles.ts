import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  headingSlot: { paddingVertical: 1.5 },

  heading: { ...typography.label, color: colors.ink },

  settings: { gap: spacing.small },
});
