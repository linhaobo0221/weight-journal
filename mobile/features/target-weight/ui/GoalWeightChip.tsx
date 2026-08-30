import { Pressable } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './GoalWeightChip.styles';

type GoalWeightChipProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  onPress: () => void;
  value: string;
};

/** Shared target-weight entry used by the A04 and A06 today states. */
export function GoalWeightChip({ fonts, label, onPress, value }: GoalWeightChipProps) {
  const text = `${label} ${value}`;

  return (
    <Pressable
      accessibilityLabel={text}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      testID="today.goal-weight.open"
    >
      <ScriptAwareText fonts={fonts} style={styles.text}>
        {text}
      </ScriptAwareText>
    </Pressable>
  );
}
