import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  scrollView: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24 },
  footer: { gap: 8, paddingBottom: 12, paddingHorizontal: 24, paddingTop: 8 },
  clear: { alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  clearLabel: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.72 },
});
