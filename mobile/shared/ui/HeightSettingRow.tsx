import { Pressable, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HeightSettingRow.styles';

type HeightSettingRowProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  privacy: string;
  testID: string;
  value: string;
  variant: 'setup' | 'settings';
};

export function HeightSettingRow({
  fonts,
  label,
  onPress,
  privacy,
  testID,
  value,
  variant,
}: HeightSettingRowProps) {
  return (
    <Pressable
      accessibilityHint={privacy}
      accessibilityLabel={`${label}, ${value}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        variant === 'setup' ? styles.setup : styles.settings,
        pressed && styles.pressed,
      ]}
      testID={testID}
    >
      <View style={styles.row}>
        <ScriptAwareText fonts={fonts} style={styles.label}>
          {label}
        </ScriptAwareText>
        <View style={styles.valueGroup}>
          <ScriptAwareText fonts={fonts} style={styles.value}>
            {value}
          </ScriptAwareText>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </View>
      <ScriptAwareText fonts={fonts} style={styles.privacy}>
        {privacy}
      </ScriptAwareText>
    </Pressable>
  );
}
