import { StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 保留趋势 / 统计获批加载布局；历史页自行组合星期标题。
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 175,
    paddingBottom: 126,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
});
