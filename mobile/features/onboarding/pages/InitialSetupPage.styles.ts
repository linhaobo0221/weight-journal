import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    gap: 24,
    paddingBottom: 12,
    paddingHorizontal: 32,
    paddingTop: 24,
  },
});
