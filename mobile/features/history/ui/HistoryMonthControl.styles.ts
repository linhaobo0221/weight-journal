import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 18,
    backgroundColor: colors.white,
  },

  arrow: { width: 44, paddingVertical: 4, alignItems: 'center', justifyContent: 'center' },

  arrowText: { fontSize: 26, lineHeight: 36, color: colors.ink, textAlign: 'center' },

  next: { color: colors.muted },

  labelSlot: { flex: 1, paddingVertical: 5.5, paddingHorizontal: 8 },

  label: { fontSize: 18, lineHeight: 25, color: colors.ink, textAlign: 'center' },

  pressed: { opacity: 0.65 },

  disabled: { opacity: 0.35 },
});
