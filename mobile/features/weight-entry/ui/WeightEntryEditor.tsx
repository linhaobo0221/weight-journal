import { View } from 'react-native';

import type { WeightEntryPeriod } from '@/features/weight-entry/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { APP_LOCALES, type AppLocale } from '@/shared/constants/translations';
import { NumericInputValue } from '@/shared/ui/NumericInputValue';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './WeightEntryEditor.styles';

type WeightEntryEditorProps = {
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  helperText: string;
  locale: AppLocale;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
  period: WeightEntryPeriod;
  periodAndTimeLabel: string;
  testIDPrefix: string;
  unit: string;
  unsetLabel: string;
  weight: string;
};

export function WeightEntryEditor({
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  fonts,
  helperText,
  locale,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
  period,
  periodAndTimeLabel,
  testIDPrefix,
  unit,
  unsetLabel,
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

      <NumericInputValue
        accessibilityLabel={weight.length > 0 ? `${weight} ${unit}` : unsetLabel}
        fonts={fonts}
        placeholder={unsetLabel}
        testID={`${testIDPrefix}.value`}
        unit={unit}
        value={weight}
      />

      <ScriptAwareText
        fonts={fonts}
        style={[styles.helperText, locale !== APP_LOCALES.CHINESE && styles.helperTextLeftAligned]}
      >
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
