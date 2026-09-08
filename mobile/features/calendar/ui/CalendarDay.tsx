import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { RecordPeriod } from '@/features/records';
import { useSelectionOpacity } from '@/shared/hooks/useSelectionOpacity';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import type { CalendarCell } from '../model/calendarPresentation';
import { styles } from './CalendarDay.styles';

type Props = {
  cell: CalendarCell;
  language: AppLanguage;
  period: RecordPeriod;
  selected: boolean;
  active: boolean;
  enabled: boolean;
  onSelect: (date: string) => void;
};

export function CalendarDay({
  cell,
  language,
  period,
  selected,
  active,
  enabled,
  onSelect,
}: Props) {
  const highlight = useSelectionOpacity(selected, active);

  const evening = period === 'evening';
  const readingColor = evening ? styles.eveningReading : styles.morningReading;
  const recorded = cell.weight !== null;

  const contents = (
    <>
      <Animated.View
        pointerEvents="none"
        style={[styles.highlight, evening && styles.eveningHighlight, highlight]}
      />

      <AppText language={language} weight={selected ? 'medium' : 'regular'} style={styles.date}>
        {cell.day}
      </AppText>

      {cell.weight !== null && (
        <View style={styles.readings}>
          <AppText language={language} style={[styles.delta, selected && readingColor]}>
            {cell.delta}
          </AppText>

          <AppText language={language} weight="medium" style={[styles.weight, readingColor]}>
            {cell.weight}
          </AppText>
        </View>
      )}
    </>
  );

  if (!recorded) {
    return (
      <View
        style={[styles.cell, styles.empty, cell.outside ? styles.outside : styles.unrecorded]}
        accessible
        accessibilityLabel={cell.label}
        testID={`calendar-day-${cell.date}`}
      >
        {contents}
      </View>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={cell.label}
      accessibilityState={{ selected, disabled: !enabled }}
      disabled={!enabled}
      onPress={() => onSelect(cell.date)}
      testID={`calendar-day-${cell.date}`}
    >
      {contents}
    </Pressable>
  );
}
