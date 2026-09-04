import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './NumericInputValue.styles';

type NumericInputValueProps = {
  accessibilityLabel?: string;
  fonts: LocalizedFontFamilies;
  placeholder: string;
  testID?: string;
  unit: string;
  value: string;
};

export function NumericInputValue({
  accessibilityLabel,
  fonts,
  placeholder,
  testID,
  unit,
  value,
}: NumericInputValueProps) {
  const hasValue = value.length > 0;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, !hasValue && styles.emptyRow]}
      testID={testID}
    >
      {hasValue ? (
        <>
          <Text style={styles.value}>{value}</Text>
          <ScriptAwareText fonts={fonts} style={styles.unit} weight="medium">
            {unit}
          </ScriptAwareText>
        </>
      ) : (
        <ScriptAwareText fonts={fonts} style={styles.placeholder} weight="medium">
          {placeholder}
        </ScriptAwareText>
      )}
    </View>
  );
}
