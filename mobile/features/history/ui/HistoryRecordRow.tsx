import { Pressable, Text, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import type { HistoryDayRecord } from '@/features/history/types';
import {
  formatHistoryDatePrimary,
  formatHistoryDateWeekday,
  formatHistoryListDate,
} from '@/features/history/utils/historyDates';
import type { AppWeightPeriod, AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { colors } from '@/shared/constants/theme';
import type { AppLocale } from '@/shared/constants/translations';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatWeightDifference } from '@/shared/utils/formatWeightDifference';
import { getWeightDifferenceTone } from '@/shared/utils/weightDeltaTone';
import {
  formatWeightValue,
  formatWeightWithUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './HistoryRecordRow.styles';

type HistoryRecordRowBaseProps = {
  accessibilityAction: string;
  differenceLabel: string;
  eveningLabel: string;
  fonts: LocalizedFontFamilies;
  isFirst?: boolean;
  isLast?: boolean;
  locale: AppLocale;
  morningLabel: string;
  striped?: boolean;
  weightUnit: AppWeightUnit;
};

type HistoryRecordRowProps = HistoryRecordRowBaseProps &
  (
    | {
        onPress: () => void;
        record: HistoryDayRecord;
        variant: 'selected';
      }
    | {
        dateKey: string;
        onPress?: () => void;
        record: HistoryDayRecord | null;
        variant: 'list';
      }
  );

function getDifference(record: HistoryDayRecord | null, weightUnit: AppWeightUnit): string {
  if (!record?.morningRecord || !record.eveningRecord) {
    return '—';
  }

  return formatWeightDifference(
    record.eveningRecord.weight,
    record.morningRecord.weight,
    weightUnit,
  ).replace(` ${getWeightUnitSymbol(weightUnit)}`, '');
}

function getWeight(
  record: HistoryDayRecord | null,
  period: AppWeightPeriod,
  weightUnit: AppWeightUnit,
): string {
  const weightRecord = period === 'morning' ? record?.morningRecord : record?.eveningRecord;
  return weightRecord ? formatWeightWithUnit(weightRecord.weight, weightUnit) : '—';
}

export function HistoryRecordRow(props: HistoryRecordRowProps) {
  const {
    accessibilityAction,
    differenceLabel,
    fonts,
    isFirst,
    isLast,
    locale,
    record,
    striped,
    variant,
    weightUnit,
  } = props;
  const difference = getDifference(record, weightUnit);
  const differenceTone = getWeightDifferenceTone(
    record?.eveningRecord?.weight ?? null,
    record?.morningRecord?.weight ?? null,
  );
  const differenceStyle =
    differenceTone === 'increase'
      ? styles.differenceIncrease
      : differenceTone === 'decrease'
        ? styles.differenceDecrease
        : styles.differenceNeutral;
  const dateKey = variant === 'list' ? props.dateKey : record.dateKey;
  const accessibilityDifference =
    record?.morningRecord && record.eveningRecord
      ? formatWeightDifference(record.eveningRecord.weight, record.morningRecord.weight, weightUnit)
      : '—';
  const accessibilityLabel = `${formatHistoryDatePrimary(dateKey, locale)}, ${formatHistoryDateWeekday(dateKey, locale)}, ${props.morningLabel} ${getWeight(record, 'morning', weightUnit)}, ${props.eveningLabel} ${getWeight(record, 'evening', weightUnit)}, ${differenceLabel} ${accessibilityDifference}, ${accessibilityAction}`;

  if (variant === 'selected') {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        android_ripple={{ color: colors.controlSubtle }}
        onPress={props.onPress}
        style={({ pressed }) => [styles.selectedRow, pressed && styles.rowPressed]}
        testID="history.selected-record.open"
      >
        <View style={styles.selectedDate}>
          <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.selectedDatePrimary}>
            {formatHistoryDatePrimary(record.dateKey, locale)}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.selectedDateSecondary}>
            {formatHistoryDateWeekday(record.dateKey, locale)}
          </ScriptAwareText>
        </View>
        <View style={styles.selectedMetrics}>
          <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.selectedMetric}>
            {`${props.morningLabel} ${
              record.morningRecord
                ? formatWeightValue(record.morningRecord.weight, weightUnit)
                : '—'
            }`}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.selectedMetric}>
            {`${props.eveningLabel} ${
              record.eveningRecord
                ? formatWeightValue(record.eveningRecord.weight, weightUnit)
                : '—'
            }`}
          </ScriptAwareText>
        </View>
        <View style={[styles.differenceChip, differenceStyle]}>
          <Text style={[styles.differenceText, differenceStyle]}>{difference}</Text>
        </View>
        <ChevronRightBrandIcon aria-hidden height={9} width={5} />
      </Pressable>
    );
  }

  const rowContents = (
    <>
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.listDate}>
        {formatHistoryListDate(dateKey, locale)}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.listWeight}>
        {getWeight(record, 'morning', weightUnit)}
      </ScriptAwareText>
      <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.listWeight}>
        {getWeight(record, 'evening', weightUnit)}
      </ScriptAwareText>
      <Text numberOfLines={1} style={[differenceStyle, styles.listDifference]}>
        {difference}
      </Text>
    </>
  );
  const rowStyles = [
    styles.listRow,
    isFirst && styles.listRowFirst,
    isLast && styles.listRowLast,
    striped && styles.listRowStriped,
  ];

  if (!record || !props.onPress) {
    return (
      <View style={rowStyles} testID={`history.list.empty-${dateKey}`}>
        {rowContents}
        <View style={styles.chevronSlot} />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      android_ripple={{ color: colors.controlSubtle }}
      onPress={props.onPress}
      style={({ pressed }) => [...rowStyles, pressed && styles.rowPressed]}
      testID={`history.list.record-${dateKey}`}
    >
      {rowContents}
      <ChevronRightBrandIcon aria-hidden height={9} width={5} />
    </Pressable>
  );
}
