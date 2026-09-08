import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { timeWheel } from '@/shared/constants/timeWheel';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.horizon,
    paddingHorizontal: spacing.card,
    overflow: 'hidden',
  },

  labels: { flexDirection: 'row', alignItems: 'center' },

  label: { flex: 1, textAlign: 'center', color: colors.muted, ...typography.progress },

  viewport: { flexDirection: 'row', overflow: 'hidden' },

  selection: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderRadius: timeWheel.selectionRadius,
    backgroundColor: colors.peach,
  },

  eveningSelection: { backgroundColor: colors.mist },

  colon: {
    position: 'absolute',
    left: '50%',
    width: 24,
    marginLeft: -12,
    justifyContent: 'center',
  },

  colonText: { color: colors.ink, textAlign: 'center' },
});

export function getWheelLayout(scale: number) {
  const height = timeWheel.rowHeight * timeWheel.visibleRows * scale;

  return {
    card: { paddingTop: 12 * scale, paddingBottom: 13 * scale },

    // 标签行高 17，在 Figma 的 20 高文字槽内各留 1.5；文字仍可自然换行。
    labels: { paddingVertical: 1.5 * scale, marginBottom: 7 * scale },

    viewport: { height },

    selection: {
      top: (height - timeWheel.selectionHeight * scale) / 2,
      height: timeWheel.selectionHeight * scale,
    },

    colon: {
      top: (height - timeWheel.itemHeight * scale) / 2,
      height: timeWheel.itemHeight * scale,
    },

    colonText: { fontSize: timeWheel.fontSize * scale },
  };
}
