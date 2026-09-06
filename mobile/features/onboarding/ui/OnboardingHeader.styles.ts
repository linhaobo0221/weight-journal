import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: spacing.regular, alignItems: 'flex-start' },
  copy: { flex: 1, minHeight: 72, gap: spacing.micro },
  title: { ...typography.title, color: colors.ink },
  subtitleBox: { minHeight: 22, justifyContent: 'center' },
  subtitle: { ...typography.caption, color: colors.muted },
  back: {
    width: 44,
    height: 44,
    padding: 10,
    borderRadius: radii.full,
    backgroundColor: colors.white,
  },
});
