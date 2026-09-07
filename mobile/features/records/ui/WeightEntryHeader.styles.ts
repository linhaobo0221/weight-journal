import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: {
    minHeight: 52,
    marginTop: spacing.small,
    marginHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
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
  title: { flex: 1, fontSize: 18, lineHeight: 25, textAlign: 'center', color: colors.ink },
  unit: { width: 44, ...typography.body, color: colors.muted, textAlign: 'center' },
  pressed: { backgroundColor: colors.line },
  disabled: { opacity: 0.5 },
});
