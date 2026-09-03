import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { UNAVAILABLE_NUMERIC_VALUE } from '@/shared/constants/valuePresentation';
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
  const hasTargetWeight = targetWeight.length > 0;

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

      <View style={[styles.targetRow, !hasTargetWeight && styles.targetRowEmpty]}>
        {hasTargetWeight ? (
          <>
            <Text style={styles.targetValue}>{targetWeight}</Text>
            <ScriptAwareText fonts={fonts} style={styles.targetUnit} weight="medium">
              {unit}
            </ScriptAwareText>
          </>
        ) : (
          <ScriptAwareText fonts={fonts} style={styles.targetPlaceholder} weight="medium">
            {unsetLabel}
          </ScriptAwareText>
        )}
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
        testIDPrefix="target-weight.key"
      />
    </View>
  );
}
