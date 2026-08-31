import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightUnitOptionCard.styles';

type WeightUnitOptionCardProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  selected: boolean;
  symbol: string;
  testID: string;
};

export function WeightUnitOptionCard({
  fonts,
  label,
  onPress,
  selected,
  symbol,
  testID,
}: WeightUnitOptionCardProps) {
  const accessibilityLabel = label === symbol ? label : `${label}, ${symbol}`;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
      testID={testID}
    >
      <ScriptAwareText
        fonts={fonts}
        style={[styles.label, selected && styles.labelSelected]}
        weight="medium"
      >
        {label}
      </ScriptAwareText>
      <View style={styles.rightSide}>
        <ScriptAwareText
          fonts={fonts}
          style={[styles.symbol, selected && styles.symbolSelected]}
          weight="medium"
        >
          {symbol}
        </ScriptAwareText>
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
