import { Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HeightEditor.styles';

type HeightEditorProps = {
  decimalLabel: string;
  deleteLabel: string;
  disabled: boolean;
  fonts: LocalizedFontFamilies;
  height: string;
  label: string;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
  placeholder: string;
  privacy: string;
  unsetLabel: string;
};

export function HeightEditor({
  decimalLabel,
  deleteLabel,
  disabled,
  fonts,
  height,
  label,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
  placeholder,
  privacy,
  unsetLabel,
}: HeightEditorProps) {
  return (
    <View style={styles.container}>
      <ScriptAwareText fonts={fonts} style={styles.label}>
        {label}
      </ScriptAwareText>
      <View
        accessible
        accessibilityLabel={`${label}, ${height ? `${height} cm` : unsetLabel}`}
        style={[styles.valueRow, !height && styles.valueRowEmpty]}
      >
        {height ? (
          <>
            <Text style={styles.value} testID="height.input.value">
              {height}
            </Text>
            <Text style={styles.unit}>cm</Text>
          </>
        ) : (
          <ScriptAwareText
            fonts={fonts}
            style={styles.placeholder}
            testID="height.input.placeholder"
            weight="medium"
          >
            {placeholder}
          </ScriptAwareText>
        )}
      </View>
      <ScriptAwareText fonts={fonts} style={styles.privacy}>
        {privacy}
      </ScriptAwareText>
      {/* Keep the native parent stable when disabling the keypad during a screen transition. */}
      <View collapsable={false} pointerEvents={disabled ? 'none' : 'auto'} style={styles.keypad}>
        <NumericKeypad
          decimalAccessibilityLabel={decimalLabel}
          deleteAccessibilityLabel={deleteLabel}
          onDecimalPress={onDecimalPress}
          onDeletePress={onDeletePress}
          onDigitPress={onDigitPress}
          testIDPrefix="height.key"
        />
      </View>
    </View>
  );
}
