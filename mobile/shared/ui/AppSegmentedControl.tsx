import { Pressable, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppSegmentedControl.styles';

type SegmentOption<Value extends string> = {
  label: string;
  testID?: string;
  value: Value;
};

type AppSegmentedControlProps<Value extends string> = {
  fonts: LocalizedFontFamilies;
  onChange: (value: Value) => void;
  options: readonly SegmentOption<Value>[];
  value: Value;
  variant?: 'uniform' | 'emphasized';
};

export function AppSegmentedControl<Value extends string>({
  fonts,
  onChange,
  options,
  value,
  variant = 'uniform',
}: AppSegmentedControlProps<Value>) {
  const emphasized = variant === 'emphasized';

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.container, emphasized && styles.emphasizedContainer]}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            accessibilityLabel={option.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ bottom: 4, top: 4 }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              emphasized && styles.emphasizedOption,
              selected && styles.optionSelected,
              pressed && (emphasized ? styles.emphasizedPressed : styles.optionPressed),
            ]}
            testID={option.testID}
          >
            <ScriptAwareText
              fonts={fonts}
              style={[
                styles.label,
                emphasized && styles.emphasizedLabel,
                selected && styles.labelSelected,
                selected && emphasized && styles.emphasizedSelectedLabel,
              ]}
              weight={selected ? 'medium' : 'regular'}
            >
              {option.label}
            </ScriptAwareText>
          </Pressable>
        );
      })}
    </View>
  );
}
