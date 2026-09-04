import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppSaveFooter.styles';

type AppSaveFooterProps = {
  caption: string;
  disabled: boolean;
  errorMessage?: string | null;
  errorTestID?: string;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  testID: string;
};

export function AppSaveFooter({
  caption,
  disabled,
  errorMessage,
  errorTestID,
  fonts,
  label,
  onPress,
  testID,
}: AppSaveFooterProps) {
  return (
    <View style={styles.container}>
      {errorMessage ? (
        <AppInlineError fonts={fonts} message={errorMessage} testID={errorTestID} />
      ) : null}
      <AppButton
        disabled={disabled}
        fonts={fonts}
        label={label}
        onPress={onPress}
        testID={testID}
      />
      <ScriptAwareText fonts={fonts} style={styles.caption}>
        {caption}
      </ScriptAwareText>
    </View>
  );
}
