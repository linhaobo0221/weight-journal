import { Pressable, View } from 'react-native';
import { AppText } from '@/shared/ui/AppText';
import type { HistoryPresentation } from '../model/historyPresentation';
import { styles } from './HistoryList.styles';

type Props = {
  view: HistoryPresentation;
  enabled: boolean;
  onOpen: (date: string) => void;
};

function HistoryRow({
  row,
  view,
  enabled,
  showDivider,
  onOpen,
}: Props & { row: HistoryPresentation['rows'][number]; showDivider: boolean }) {
  return (
    <Pressable
      onPress={() => onOpen(row.date)}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={row.label}
      accessibilityState={{ disabled: !enabled }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={`history-row-${row.date}`}
    >
      <View style={styles.dateColumn}>
        <AppText language={view.language} weight="medium" style={styles.date}>
          {row.dateLabel}
        </AppText>
      </View>

      <View style={styles.weightColumn}>
        <AppText language={view.language} style={[styles.weight, styles.morning]}>
          {row.morning}
        </AppText>
      </View>

      <View style={styles.weightColumn}>
        <AppText language={view.language} style={[styles.weight, styles.evening]}>
          {row.evening}
        </AppText>
      </View>

      <View style={styles.deltaColumn}>
        <AppText language={view.language} style={styles.delta}>
          {row.delta}
        </AppText>
      </View>

      <View style={styles.arrowColumn}>
        <AppText language={view.language} style={styles.arrow}>
          ›
        </AppText>
      </View>

      {showDivider && <View style={styles.divider} />}
    </Pressable>
  );
}

export function HistoryList(props: Props) {
  const { view } = props;

  return (
    <View style={styles.table} testID="history-list">
      <View style={styles.header}>
        <View style={styles.dateColumn}>
          <AppText language={view.language} style={styles.headerLabel}>
            {view.copy.date}
          </AppText>
        </View>

        <View style={styles.weightColumn}>
          <AppText language={view.language} style={[styles.headerLabel, styles.morning]}>
            {view.copy.morning}
          </AppText>
        </View>

        <View style={styles.weightColumn}>
          <AppText language={view.language} style={[styles.headerLabel, styles.evening]}>
            {view.copy.evening}
          </AppText>
        </View>

        <View style={styles.lastHeaderColumn}>
          <AppText language={view.language} style={styles.headerLabel}>
            {`${view.copy.difference} / ${view.unit}`}
          </AppText>
        </View>
      </View>

      {view.rows.map((row, index) => (
        <HistoryRow
          key={row.date}
          {...props}
          row={row}
          showDivider={index < view.rows.length - 1}
        />
      ))}
    </View>
  );
}
