import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.regular },

  back: { padding: 10, backgroundColor: colors.white, borderRadius: radii.full },

  pressed: { backgroundColor: colors.peach },

  copy: { flex: 1, gap: spacing.micro, paddingBottom: spacing.small },

  title: { ...typography.title, color: colors.ink },

  subtitleSlot: { paddingVertical: 2 },

  subtitle: { ...typography.caption, color: colors.muted },
});
