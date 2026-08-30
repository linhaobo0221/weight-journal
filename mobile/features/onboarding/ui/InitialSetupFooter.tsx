import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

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
        fonts={fonts}
        label={label}
        onPress={onPress}
        testID="initial-setup.start-recording.submit"
      />
      <ScriptAwareText fonts={fonts} style={styles.caption}>
        {caption}
      </ScriptAwareText>
    </View>
  );
}
