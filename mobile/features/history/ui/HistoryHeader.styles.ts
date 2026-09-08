import { StyleSheet } from 'react-native';
import { colors, radii, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  header: { gap: 2 },

  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  title: { ...typography.title, color: colors.ink, flex: 1 },

  titleWithToggle: { paddingRight: 88 },

  subtitleSlot: { paddingVertical: 2 },

  subtitle: { ...typography.caption, color: colors.muted },

  toggleDock: { position: 'absolute', top: 7, right: 0 },

  toggle: {
    width: 80,
    paddingHorizontal: 5,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.white,
  },

  toggleLabel: { ...typography.body, color: colors.ink, textAlign: 'center' },

  pressed: { opacity: 0.65 },
});
