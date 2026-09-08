import { StyleSheet } from 'react-native';

import { colors, radii, typography } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.action,
    borderRadius: radii.button,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 16,
    width: '100%',
  },

  pressed: { backgroundColor: colors.actionPressed },

  danger: { backgroundColor: colors.error, paddingHorizontal: 8 },

  dangerPressed: { opacity: 0.8 },

  disabled: { backgroundColor: colors.line },

  disabledText: { color: colors.muted },

  // 22 pt 行高加内距形成 24 pt 的 Figma 槽位，不锁死原生文字高度。
  label: { width: '100%', paddingVertical: 1, justifyContent: 'center' },

  text: { ...typography.label, color: colors.white, textAlign: 'center' },
});
