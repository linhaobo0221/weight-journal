import { StyleSheet } from 'react-native';
import { colors, radii } from '@/shared/constants/designTokens';
import { toggleSwitch } from '@/shared/constants/toggleSwitch';

export const styles = StyleSheet.create({
  track: { width: toggleSwitch.width, height: toggleSwitch.height, borderRadius: radii.full },

  thumb: {
    position: 'absolute',
    left: 0,
    top: toggleSwitch.inset,
    height: toggleSwitch.thumb,
    borderRadius: radii.full,
    backgroundColor: colors.white,
  },
});
