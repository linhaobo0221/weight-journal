import { Pressable, View } from 'react-native';

import ChevronLeftIcon from '@/assets/icons/chevron-left.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryMonthHeader.styles';

type HistoryMonthHeaderProps = {
  fonts: LocalizedFontFamilies;
  label: string;
  nextAccessibilityLabel: string;
  onNext: () => void;
  onPrevious: () => void;
  previousAccessibilityLabel: string;
};

export function HistoryMonthHeader({
  fonts,
  label,
  nextAccessibilityLabel,
  onNext,
  onPrevious,
  previousAccessibilityLabel,
}: HistoryMonthHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel={previousAccessibilityLabel}
        accessibilityRole="button"
        hitSlop={4}
        onPress={onPrevious}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        testID="history.month.previous"
      >
        <ChevronLeftIcon height={9} width={5} />
      </Pressable>
      <ScriptAwareText fonts={fonts} style={styles.label} weight="medium">
        {label}
      </ScriptAwareText>
      <Pressable
        accessibilityLabel={nextAccessibilityLabel}
        accessibilityRole="button"
        hitSlop={4}
        onPress={onNext}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        testID="history.month.next"
      >
        <View style={styles.nextIcon}>
          <ChevronLeftIcon height={9} width={5} />
        </View>
      </Pressable>
    </View>
  );
}
