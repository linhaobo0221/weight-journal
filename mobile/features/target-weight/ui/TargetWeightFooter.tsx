import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppButton } from '@/shared/ui/AppButton';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TargetWeightFooter.styles';

type TargetWeightFooterProps = {
  caption: string;
  disabled: boolean;
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
};

export function TargetWeightFooter({
  caption,
  disabled,
  fonts,
  label,
  onPress,
}: TargetWeightFooterProps) {
  return (
    <View style={styles.container}>
      <AppButton
        disabled={disabled}
        fonts={fonts}
        label={label}
        onPress={onPress}
        testID="target-weight.save"
      />
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.caption}>
        {caption}
      </ScriptAwareText>
    </View>
  );
}
