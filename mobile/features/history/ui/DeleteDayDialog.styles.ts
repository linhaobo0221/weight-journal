import { StyleSheet, type ViewStyle } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  overlay: { flex: 1 },

  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.ink },

  dialog: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 26,
    backgroundColor: colors.white,
    borderRadius: radii.horizon,
    boxShadow: '0px 12px 32px -8px rgba(39, 48, 45, 0.1)',
  },

  titleSlot: { paddingVertical: 0.5 },

  title: { fontSize: 24, lineHeight: 34, color: colors.ink },

  subtitleSlot: { paddingVertical: 2, marginTop: 6 },

  subtitle: { fontSize: 13, lineHeight: 18, color: colors.muted },

  descriptionSlot: { marginTop: 20, paddingBottom: 5 },

  description: { fontSize: 14, lineHeight: 23, color: colors.muted },

  actions: { marginTop: 28, gap: 14 },

  cancel: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingVertical: 14.5,
    paddingHorizontal: 8,
  },

  cancelLabel: { fontSize: 15, lineHeight: 21, color: colors.ink, textAlign: 'center' },

  pressed: { opacity: 0.65 },

  disabled: { opacity: 0.35 },
});

export function overlayContent(insets: EdgeInsets): ViewStyle {
  return {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: Math.max(24, insets.top, insets.bottom),
    paddingHorizontal: Math.max(24, insets.left, insets.right),
  };
}
