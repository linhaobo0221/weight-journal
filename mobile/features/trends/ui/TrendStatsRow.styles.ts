import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderColor: colors.divider,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    padding: 12,
  },
  container: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 0.2,
    lineHeight: 16,
  },
  value: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  valueEmphasized: {
    color: colors.brand,
  },
});
