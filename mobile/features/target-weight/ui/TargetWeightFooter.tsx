import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';

import { styles } from './TargetWeightFooter.styles';

type TargetWeightFooterProps = {
  caption: string;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
};

export function TargetWeightFooter({ caption, fonts, label, onPress }: TargetWeightFooterProps) {
  return (
    <View style={styles.container}>
      <AppButton
        fontFamily={fonts.medium}
        label={label}
        onPress={onPress}
        testID="target-weight.save"
      />
      <Text numberOfLines={1} style={[styles.caption, { fontFamily: fonts.regular }]}>
        {caption}
      </Text>
    </View>
  );
}
