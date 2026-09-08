import { StyleSheet } from 'react-native';
import { backupCardSize } from '@/features/settings/model/backupImage';
import { colors, radii } from '@/shared/constants/designTokens';

export const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: backupCardSize.width / backupCardSize.height,
    borderRadius: radii.card,
    backgroundColor: colors.night,
    overflow: 'hidden',
  },

  image: { width: '100%', height: '100%' },
});
