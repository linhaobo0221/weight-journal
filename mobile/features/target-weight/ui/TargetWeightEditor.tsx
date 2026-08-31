import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TargetWeightEditor.styles';

type TargetWeightEditorProps = {
  achievementDateLabel: string;
  currentWeightLabel: string;
  currentWeightValue: string;
  decimalAccessibilityLabel: string;
  deleteAccessibilityLabel: string;
  fonts: LocalizedFontFamilies;
  helperText: string;
  onAchievementDatePress: () => void;
  onDecimalPress: () => void;
  onDeletePress: () => void;
  onDigitPress: (digit: string) => void;
  targetWeight: string;
  unit: string;
  unsetLabel: string;
};

export function TargetWeightEditor({
  achievementDateLabel,
  currentWeightLabel,
  currentWeightValue,
  decimalAccessibilityLabel,
  deleteAccessibilityLabel,
  fonts,
  helperText,
  onAchievementDatePress,
  onDecimalPress,
  onDeletePress,
  onDigitPress,
  targetWeight,
  unit,
  unsetLabel,
}: TargetWeightEditorProps) {
  const currentWeightText = `${currentWeightLabel}${currentWeightValue}`;
  const hasTargetWeight = targetWeight.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.chip}>
        <ScriptAwareText fonts={fonts} style={styles.chipText}>
          {currentWeightText}
        </ScriptAwareText>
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

      <Pressable
        accessibilityLabel={`${achievementDateLabel}: ${unsetLabel}`}
        accessibilityRole="button"
        onPress={onAchievementDatePress}
        style={({ pressed }) => [styles.achievementRow, pressed && styles.achievementRowPressed]}
        testID="target-weight.achievement-date.open"
      >
        <ScriptAwareText fonts={fonts} style={styles.achievementLabel} weight="medium">
          {achievementDateLabel}
        </ScriptAwareText>
        <View style={styles.achievementValueGroup}>
          <ScriptAwareText fonts={fonts} style={styles.achievementValue}>
            {unsetLabel}
          </ScriptAwareText>
          <Text style={[styles.achievementChevron, { fontFamily: fonts.regular }]}>›</Text>
        </View>
      </Pressable>
    </View>
  );
}
