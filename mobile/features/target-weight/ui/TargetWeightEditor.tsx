import { View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
import { NumericInputValue } from '@/shared/ui/NumericInputValue';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { UnavailableNumericValue } from '@/shared/ui/UnavailableNumericValue';

import { styles } from './TargetWeightEditor.styles';

type TargetWeightEditorProps = {
  currentWeightText: string;
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  helperText: string;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
  targetWeight: string;
  unit: string;
  unsetLabel: string;
};

export function TargetWeightEditor({
  currentWeightText,
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  fonts,
  helperText,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
  targetWeight,
  unit,
  unsetLabel,
}: TargetWeightEditorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.chip}>
        {currentWeightText === UNAVAILABLE_NUMERIC_VALUE ? (
          <UnavailableNumericValue style={styles.chipText} />
        ) : (
          <ScriptAwareText fonts={fonts} style={styles.chipText}>
            {currentWeightText}
          </ScriptAwareText>
        )}
      </View>

      <NumericInputValue fonts={fonts} placeholder={unsetLabel} unit={unit} value={targetWeight} />

      <ScriptAwareText fonts={fonts} style={styles.helperText}>
        {helperText}
      </ScriptAwareText>

      <NumericKeypad
        decimalAccessibilityLabel={decimalAccessibilityLabel}
        deleteAccessibilityLabel={deleteAccessibilityLabel}
        onDecimalPress={onDecimalPress}
        onDeletePress={onDeletePress}
        onDigitPress={onDigitPress}
        testIDPrefix="target-weight.key"
      />
    </View>
  );
}
