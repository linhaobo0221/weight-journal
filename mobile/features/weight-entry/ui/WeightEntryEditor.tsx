import { Text, View } from 'react-native';

import type { WeightEntryPeriod } from '@/features/weight-entry/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightEntryEditor.styles';

type WeightEntryEditorProps = {
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  helperText: string;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
  period: WeightEntryPeriod;
  periodAndTimeLabel: string;
  testIDPrefix: string;
  unit: string;
  weight: string;
};

export function WeightEntryEditor({
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  fonts,
  helperText,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
  period,
  periodAndTimeLabel,
  testIDPrefix,
  unit,
  weight,
}: WeightEntryEditorProps) {
  const morning = period === 'morning';

  return (
    <View style={styles.container}>
      <View style={[styles.periodChip, morning ? styles.morningChip : styles.eveningChip]}>
        <ScriptAwareText
          fonts={fonts}
          style={[styles.periodChipText, morning ? styles.morningChipText : styles.eveningChipText]}
        >
          {periodAndTimeLabel}
        </ScriptAwareText>
      </View>

      <View
        accessibilityLabel={`${weight} ${unit}`}
        style={styles.valueRow}
        testID={`${testIDPrefix}.value`}
      >
        <Text style={styles.value}>{weight}</Text>
        <ScriptAwareText fonts={fonts} style={styles.unit} weight="medium">
          {unit}
        </ScriptAwareText>
      </View>

      <ScriptAwareText fonts={fonts} style={styles.helperText}>
        {helperText}
      </ScriptAwareText>

      <NumericKeypad
        decimalAccessibilityLabel={decimalAccessibilityLabel}
        deleteAccessibilityLabel={deleteAccessibilityLabel}
        onDecimalPress={onDecimalPress}
        onDeletePress={onDeletePress}
        onDigitPress={onDigitPress}
        testIDPrefix={`${testIDPrefix}.key`}
      />
    </View>
  );
}
