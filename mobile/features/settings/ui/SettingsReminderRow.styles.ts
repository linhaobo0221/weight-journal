import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/constants/designTokens';
import { toggleSwitch } from '@/shared/constants/toggleSwitch';

export const styles = StyleSheet.create({
  row: {
    padding: spacing.regular,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },

  // Figma 三列 125 / 85 / 44，中间两段均分余量；小屏先让标签换行。
  labelSlot: { width: 125, flexShrink: 1, paddingVertical: 6 },

  timeSlot: { width: 85, flexShrink: 1, alignItems: 'flex-end' },

  timeContent: { maxWidth: '100%', paddingVertical: 7 },

  // 85 是右对齐文字栏，不是高亮宽度；反馈只围绕真实文案对称外扩，不移动文字。
  timeFeedback: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -spacing.small,
    right: -spacing.small,
    borderRadius: radii.button,
  },

  timePressed: { backgroundColor: colors.peach },

  switchButton: { width: toggleSwitch.width, height: toggleSwitch.height },

  label: { ...typography.body, color: colors.ink },

  time: { ...typography.caption, color: colors.muted, textAlign: 'right' },
});
