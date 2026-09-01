import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppInlineError.styles';

type AppInlineErrorProps = {
  fonts: LocalizedFontFamilies;
  message: string;
  testID?: string;
};

export function AppInlineError({ fonts, message, testID }: AppInlineErrorProps) {
  return (
    <View accessibilityRole="alert" style={styles.card} testID={testID}>
      <ScriptAwareText fonts={fonts} style={styles.message}>
        {message}
      </ScriptAwareText>
    </View>
  );
}
