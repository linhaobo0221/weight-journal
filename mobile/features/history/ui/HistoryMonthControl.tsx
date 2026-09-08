import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HistoryMonthControl.styles';

type Props = {
  language: AppLanguage;
  label: string;
  previousLabel: string;
  nextLabel: string;
  canPrevious: boolean;
  canNext: boolean;
  onMove: (direction: -1 | 1) => void;
};

export function HistoryMonthControl({
  language,
  label,
  previousLabel,
  nextLabel,
  canPrevious,
  canNext,
  onMove,
}: Props) {
  return (
    <View style={styles.control} testID="history-month">
      <Pressable
        onPress={() => onMove(-1)}
        disabled={!canPrevious}
        accessibilityRole="button"
        accessibilityLabel={previousLabel}
        accessibilityState={{ disabled: !canPrevious }}
        style={({ pressed }) => [
          styles.arrow,
          pressed && styles.pressed,
          !canPrevious && styles.disabled,
        ]}
      >
        <AppText language={language} style={styles.arrowText}>
          ‹
        </AppText>
      </Pressable>

      <View style={styles.labelSlot}>
        <AppText language={language} weight="medium" style={styles.label}>
          {label}
        </AppText>
      </View>

      <Pressable
        onPress={() => onMove(1)}
        disabled={!canNext}
        accessibilityRole="button"
        accessibilityLabel={nextLabel}
        accessibilityState={{ disabled: !canNext }}
        style={({ pressed }) => [
          styles.arrow,
          pressed && styles.pressed,
          !canNext && styles.disabled,
        ]}
      >
        <AppText language={language} style={[styles.arrowText, styles.next]}>
          ›
        </AppText>
      </Pressable>
    </View>
  );
}
