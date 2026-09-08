import { StyleSheet, type ViewStyle } from 'react-native';
import { colors } from '@/shared/constants/designTokens';

// 按钮文字参与正常的两列布局，深色胶囊独立叠在背景层，由共通 Hook 控制横向位移。
export const styles = StyleSheet.create({
  control: {
    padding: 4,
    flexDirection: 'row',
    gap: 4,
    backgroundColor: colors.line,
    borderRadius: 20,
  },

  option: {
    flex: 1,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },

  label: { fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },

  labelSlot: { paddingVertical: 1 },

  selected: { color: colors.white },

  indicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: 16,
    backgroundColor: colors.night,
  },
});

/** 将实测单项宽度映射为胶囊样式，动态样式构造与组件 JSX 保持分离。 */
export function indicatorWidth(width: number): ViewStyle {
  return { width };
}
