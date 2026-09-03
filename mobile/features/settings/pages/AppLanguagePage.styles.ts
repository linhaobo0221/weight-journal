import { StyleSheet } from 'react-native';
import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  content: { gap: 20, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  description: { color: colors.textSecondary, fontSize: 14, lineHeight: 22 },
  options: { gap: 12 },
  note: { color: colors.textSecondary, fontSize: 12, lineHeight: 20, textAlign: 'center' },
});
