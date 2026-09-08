import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSelectionOpacity } from '@/shared/hooks/useSelectionOpacity';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import type { HistoryCell, HistoryPresentation } from '../model/historyPresentation';
import { styles } from './HistoryCalendar.styles';

type Props = {
  view: HistoryPresentation;
  enabled: boolean;
  active: boolean;
  onSelect: (date: string) => void;
  onOpen: (date: string) => void;
};

function HistoryCalendarDay({
  cell,
  language,
  enabled,
  active,
  onSelect,
}: {
  cell: HistoryCell;
  language: AppLanguage;
  enabled: boolean;
  active: boolean;
  onSelect: (date: string) => void;
}) {
  const selection = useSelectionOpacity(cell.selected, active);

  const disabled = !enabled || !cell.selectable;

  return (
    <Pressable
      onPress={() => onSelect(cell.date)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={cell.label}
      accessibilityState={{ selected: cell.selected, disabled }}
      style={({ pressed }) => [
        styles.cell,
        !cell.selectable ? styles.outside : !cell.morning && !cell.evening && styles.unrecorded,
        pressed && styles.pressed,
      ]}
      testID={`history-day-${cell.date}`}
    >
      <Animated.View pointerEvents="none" style={[styles.highlight, selection]} />

      <AppText language={language} weight={cell.selected ? 'medium' : 'regular'} style={styles.day}>
        {cell.day}
      </AppText>

      <View
        style={styles.dots}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={[styles.dot, styles.morningDot, !cell.morning && styles.absentDot]} />
        <View style={[styles.dot, styles.eveningDot, !cell.evening && styles.absentDot]} />
      </View>
    </Pressable>
  );
}

export function HistoryCalendar({ view, enabled, active, onSelect, onOpen }: Props) {
  return (
    <View style={styles.content} testID="history-calendar">
      <View style={styles.grid}>
        <View style={styles.week}>
          {view.weekdays.map((day) => (
            <AppText key={day} language={view.language} style={styles.weekday}>
              {day}
            </AppText>
          ))}
        </View>

        <View style={styles.weeks}>
          {view.weeks.map((week) => (
            <View key={week[0].date} style={styles.week}>
              {week.map((cell) => (
                <HistoryCalendarDay
                  key={cell.date}
                  cell={cell}
                  language={view.language}
                  enabled={enabled}
                  active={active}
                  onSelect={onSelect}
                />
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.legend}>
        {(['morning', 'evening'] as const).map((period) => (
          <View style={styles.legendGroup} key={period}>
            <View
              style={[
                styles.legendDot,
                period === 'morning' ? styles.morningDot : styles.eveningDot,
              ]}
            />

            <AppText
              language={view.language}
              style={[
                styles.legendLabel,
                period === 'morning' ? styles.morningReading : styles.eveningReading,
              ]}
            >
              {view.copy[period]}
            </AppText>
          </View>
        ))}

        <AppText language={view.language} style={styles.instruction}>
          {view.copy.legendInstruction.replace('{unit}', view.unit)}
        </AppText>
      </View>

      {view.selected && (
        <View style={styles.selectedCard}>
          <View style={styles.selectedHeader}>
            <AppText language={view.language} weight="medium" style={styles.selectedDate}>
              {view.selected.label}
            </AppText>

            <Pressable
              onPress={() => view.selected && onOpen(view.selected.date)}
              disabled={!enabled}
              accessibilityRole="button"
              accessibilityLabel={view.copy.details}
              accessibilityState={{ disabled: !enabled }}
              hitSlop={10}
              style={({ pressed }) => [
                styles.detailsButton,
                pressed && styles.pressed,
                !enabled && styles.disabled,
              ]}
              testID="history-selected-details"
            >
              <AppText language={view.language} style={styles.details}>
                {view.copy.details}
              </AppText>
            </Pressable>
          </View>

          <View style={styles.selectedReadings}>
            <AppText language={view.language} style={[styles.selectedValue, styles.morningReading]}>
              {view.selected.morning}
            </AppText>

            <AppText language={view.language} style={[styles.selectedValue, styles.eveningReading]}>
              {view.selected.evening}
            </AppText>
          </View>

          <AppText language={view.language} style={styles.selectedDelta}>
            {view.selected.delta}
          </AppText>
        </View>
      )}

      <View style={styles.summary}>
        <AppText language={view.language} weight="medium" style={styles.summaryTitle}>
          {view.copy.monthSummary}
        </AppText>

        <View style={styles.metrics}>
          {[view.statistics.slice(0, 2), view.statistics.slice(2)].map((row) => (
            <View key={row[0].key} style={styles.metricRow}>
              {row.map((metric) => (
                <View key={metric.key} style={styles.metric}>
                  <AppText language={view.language} style={styles.metricLabel}>
                    {metric.label}
                  </AppText>

                  <AppText language={view.language} style={styles.metricValue}>
                    {metric.value}
                  </AppText>
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
