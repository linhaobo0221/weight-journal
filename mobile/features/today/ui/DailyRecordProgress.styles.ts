import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 4,
    width: '100%',
  },
  fill: {
    backgroundColor: colors.brand,
    height: 4,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headlineContainer: {
    gap: 8,
  },
  headlineHeader: {
    alignItems: 'baseline',
    gap: 12,
  },
  headlineLabel: {
    flex: 1,
    fontSize: 24,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  track: {
    backgroundColor: colors.progressTrack,
    borderRadius: 100,
    height: 4,
    overflow: 'hidden',
  },
  value: {
    color: colors.brandText,
    fontSize: 15,
    lineHeight: 22,
  },
});
