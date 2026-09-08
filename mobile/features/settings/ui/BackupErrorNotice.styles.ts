import { StyleSheet } from 'react-native';
import { colors, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.errorBackground,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 13,
  },

  accent: {
    position: 'absolute',
    left: 0,
    top: 16,
    bottom: 16,
    width: 3,
    borderRadius: 999,
    backgroundColor: colors.error,
  },

  titleSlot: { paddingVertical: 1.5 },

  title: { fontSize: 15, lineHeight: 21, color: colors.error },

  message: { marginTop: 4, paddingBottom: 2, fontSize: 12, lineHeight: 18, color: colors.error },

  action: { marginTop: 13, paddingVertical: 2, alignSelf: 'stretch' },

  actionText: { ...typography.caption, color: colors.error },

  pressed: { opacity: 0.65 },

  disabled: { opacity: 0.5 },
});
