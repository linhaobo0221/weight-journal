import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/constants/designTokens';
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

  timeSlot: { width: 85, flexShrink: 1, paddingVertical: 7 },

  switchButton: { width: toggleSwitch.width, height: toggleSwitch.height },

  label: { ...typography.body, color: colors.ink },

  time: { ...typography.caption, color: colors.muted, textAlign: 'right' },
});
