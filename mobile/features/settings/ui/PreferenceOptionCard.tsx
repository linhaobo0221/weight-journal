import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './PreferenceOptionCard.styles';

type PreferenceOptionCardProps = {
  description?: string;
  disabled?: boolean;
  highlightSelectedLabel?: boolean;
  labelWeight?: 'regular' | 'medium';
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  selected: boolean;
  symbol?: string;
  testID: string;
};

export function PreferenceOptionCard({
  description,
  disabled = false,
  highlightSelectedLabel = true,
  labelWeight = 'medium',
  fonts,
  label,
  onPress,
  selected,
  symbol,
  testID,
}: PreferenceOptionCardProps) {
  const accessibilityLabel = [label, symbol !== label ? symbol : null, description]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
      testID={testID}
    >
      <View style={styles.copy}>
        <ScriptAwareText
          fonts={fonts}
          style={[styles.label, selected && highlightSelectedLabel && styles.labelSelected]}
          weight={labelWeight}
        >
          {label}
        </ScriptAwareText>
        {description ? (
          <ScriptAwareText fonts={fonts} style={styles.description}>
            {description}
          </ScriptAwareText>
        ) : null}
      </View>
      <View style={styles.rightSide}>
        {symbol ? (
          <ScriptAwareText
            fonts={fonts}
            style={[styles.symbol, selected && styles.symbolSelected]}
            weight="medium"
          >
            {symbol}
          </ScriptAwareText>
        ) : null}
        {selected ? (
          <View accessibilityElementsHidden style={styles.check}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        ) : (
          <View accessibilityElementsHidden style={styles.radio} />
        )}
      </View>
    </Pressable>
  );
}
