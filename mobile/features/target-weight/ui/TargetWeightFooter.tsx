import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TargetWeightFooter.styles';

type TargetWeightFooterProps = {
  caption: string;
  disabled: boolean;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  saveErrorMessage?: string | null;
};

export function TargetWeightFooter({
  caption,
  disabled,
  fonts,
  label,
  onPress,
  saveErrorMessage,
}: TargetWeightFooterProps) {
  return (
    <View style={styles.container}>
      {saveErrorMessage ? (
        <AppInlineError
          fonts={fonts}
          message={saveErrorMessage}
          testID="target-weight.save-error"
        />
      ) : null}
      <AppButton
        disabled={disabled}
        fonts={fonts}
        label={label}
        onPress={onPress}
        testID="target-weight.save"
      />
      <ScriptAwareText fonts={fonts} style={styles.caption}>
        {caption}
      </ScriptAwareText>
    </View>
  );
}
