import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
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
  testID,
}: WeightEntryFooterProps) {
  const caption = `${captionPrefix}${captionMetric ?? ''}${captionSuffix ?? ''}`;

  return (
    <View style={styles.container}>
      <AppButton
        disabled={disabled}
        fonts={fonts}
        label={label}
        onPress={onPress}
        testID={testID}
      />
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.caption}>
        {caption}
      </ScriptAwareText>
    </View>
  );
}
