import { Pressable, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import { colors, type LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppSettingLinkRow.styles';

type AppSettingLinkRowProps = {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  fonts: LocalizedFontFamilies;
  label: string;
  layout?: 'inline' | 'inset' | 'card';
  onPress: () => void;
  testID?: string;
  value: string;
};

export function AppSettingLinkRow({
  accessibilityHint,
  accessibilityLabel,
  fonts,
  label,
  layout = 'inset',
  onPress,
  testID,
  value,
}: AppSettingLinkRowProps) {
  const inline = layout === 'inline';
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel ?? `${label}, ${value}`}
      accessibilityRole="button"
      android_ripple={inline ? undefined : { color: colors.controlSubtle }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        styles[layout],
        pressed && (inline ? styles.inlinePressed : styles.pressed),
      ]}
      testID={testID}
    >
      <ScriptAwareText
        fonts={fonts}
        style={[styles.label, !inline && styles.shrink]}
        weight="medium"
      >
        {label}
      </ScriptAwareText>
      <View style={[styles.valueGroup, inline ? styles.inlineValueGroup : styles.shrink]}>
        <ScriptAwareText
          fonts={fonts}
          style={[
            styles.value,
            inline && styles.inlineValue,
            layout === 'inset' && styles.insetValue,
            layout === 'card' && styles.cardValue,
          ]}
        >
          {value}
        </ScriptAwareText>
        <ChevronRightBrandIcon aria-hidden height={9} width={5} />
      </View>
    </Pressable>
  );
}
