import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  completedContent: {
    paddingBottom: 4,
  },
  content: {
    paddingBottom: 16,
  },
  scrollView: {
    backgroundColor: colors.background,
    flex: 1,
  },
});
