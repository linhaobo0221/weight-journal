import { StyleSheet } from 'react-native';
import { spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // 取消占用普通页按钮后 28 的留白，不能再把整组抬高 28。
  footer: { gap: spacing.small, marginBottom: -28 },
});
