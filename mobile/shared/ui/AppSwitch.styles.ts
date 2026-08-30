import { StyleSheet } from 'react-native';

import { colors } from '@/shared/constants/theme';

export const styles = StyleSheet.create({
  activeTrack: {
    backgroundColor: colors.switchOn,
    bottom: 0,
    borderRadius: 12,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  hitArea: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  inactiveTrack: {
    backgroundColor: colors.switchOff,
    borderColor: colors.switchBorder,
    borderRadius: 12,
    borderWidth: 1,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  thumb: {
    backgroundColor: colors.white,
    borderRadius: 10,
    height: 20,
    left: 2,
    position: 'absolute',
    top: 2,
    width: 20,
  },
  track: {
    borderRadius: 12,
    height: 24,
    overflow: 'hidden',
    width: 44,
  },
});
