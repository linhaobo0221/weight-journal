import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  picker: { marginTop: spacing.page },
  about: { marginTop: 26 },
  skip: { minHeight: 20, alignItems: 'center', justifyContent: 'center' },
  skipText: { ...typography.caption, color: colors.muted },
});
