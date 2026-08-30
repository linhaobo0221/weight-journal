import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';

import { styles } from './InitialSetupFooter.styles';

type InitialSetupFooterProps = {
  caption: string;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
};

export function InitialSetupFooter({ caption, fonts, label, onPress }: InitialSetupFooterProps) {
  return (
    <View style={styles.container}>
      <AppButton
        fontFamily={fonts.medium}
        label={label}
        onPress={onPress}
        testID="initial-setup.start-recording.submit"
      />
      <Text style={[styles.caption, { fontFamily: fonts.regular }]}>{caption}</Text>
    </View>
  );
}
