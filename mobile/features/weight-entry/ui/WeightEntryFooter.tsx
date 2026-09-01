import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
import { AppInlineError } from '@/shared/ui/AppInlineError';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightEntryFooter.styles';

type WeightEntryFooterProps = {
  captionMetric?: string;
  captionPrefix: string;
  captionSuffix?: string;
  disabled: boolean;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  saveErrorMessage?: string | null;
  testID: string;
};

export function WeightEntryFooter({
  captionMetric,
  captionPrefix,
  captionSuffix,
  disabled,
  fonts,
  label,
  onPress,
  saveErrorMessage,
  testID,
}: WeightEntryFooterProps) {
  const caption = `${captionPrefix}${captionMetric ?? ''}${captionSuffix ?? ''}`;

  return (
    <View style={styles.container}>
      {saveErrorMessage ? (
        <AppInlineError fonts={fonts} message={saveErrorMessage} testID={`${testID}-error`} />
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
