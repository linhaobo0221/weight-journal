import { StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  // Preserve the approved trends/statistics layout; history supplies its weekday header.
  card: {
    paddingHorizontal: spacing.card,
    paddingTop: 175,
    paddingBottom: 126,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
});
