import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { timeWheel } from '@/shared/constants/timeWheel';

const viewportHeight = timeWheel.rowHeight * timeWheel.visibleRows;

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.horizon,
    paddingHorizontal: spacing.card,
    paddingTop: 12,
    paddingBottom: 13,
    overflow: 'hidden',
  },

  // 标签行高 17，在 Figma 的 20 高文字槽内各留 1.5；文字仍可自然换行。
  labels: { flexDirection: 'row', alignItems: 'center', paddingVertical: 1.5, marginBottom: 7 },

  label: { flex: 1, textAlign: 'center', color: colors.muted, ...typography.progress },

  viewport: { flexDirection: 'row', overflow: 'hidden', height: viewportHeight },

  selection: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (viewportHeight - timeWheel.selectionHeight) / 2,
    height: timeWheel.selectionHeight,
    borderRadius: timeWheel.selectionRadius,
    backgroundColor: colors.peach,
  },

  eveningSelection: { backgroundColor: colors.mist },

  colon: {
    position: 'absolute',
    left: '50%',
    width: 24,
    marginLeft: -12,
    top: (viewportHeight - timeWheel.itemHeight) / 2,
    height: timeWheel.itemHeight,
    justifyContent: 'center',
  },

  colonText: { color: colors.ink, textAlign: 'center', fontSize: timeWheel.fontSize },
});
