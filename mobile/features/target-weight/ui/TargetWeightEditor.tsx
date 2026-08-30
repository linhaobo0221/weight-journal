import { Pressable, Text, View } from 'react-native';

import { NumericKeypad } from '@/features/target-weight/ui/NumericKeypad';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';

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
  return (
    <View style={styles.container}>
      <View style={styles.chip}>
        <View style={styles.chipIconPlaceholder} />
        <Text style={[styles.chipText, { fontFamily: fonts.regular }]}>
          {currentWeightLabel}
          <Text style={styles.chipValue}>{currentWeightValue}</Text>
        </Text>
      </View>

      <View style={styles.targetRow}>
        <Text style={styles.targetValue}>{targetWeight}</Text>
        <Text style={styles.targetUnit}>{unit}</Text>
      </View>

      <Text style={[styles.helperText, { fontFamily: fonts.regular }]}>{helperText}</Text>

      <NumericKeypad
        decimalAccessibilityLabel={decimalAccessibilityLabel}
        deleteAccessibilityLabel={deleteAccessibilityLabel}
        fonts={fonts}
        onDecimalPress={onDecimalPress}
        onDeletePress={onDeletePress}
        onDigitPress={onDigitPress}
      />

      <Pressable
        accessibilityLabel={`${achievementDateLabel}: ${unsetLabel}`}
        accessibilityRole="button"
        onPress={onAchievementDatePress}
        style={({ pressed }) => [styles.achievementRow, pressed && styles.achievementRowPressed]}
        testID="target-weight.achievement-date.open"
      >
        <Text style={[styles.achievementLabel, { fontFamily: fonts.medium }]}>
          {achievementDateLabel}
        </Text>
        <View style={styles.achievementValueGroup}>
          <Text style={[styles.achievementValue, { fontFamily: fonts.regular }]}>{unsetLabel}</Text>
          <Text style={[styles.achievementChevron, { fontFamily: fonts.regular }]}>›</Text>
        </View>
      </Pressable>
    </View>
  );
}
