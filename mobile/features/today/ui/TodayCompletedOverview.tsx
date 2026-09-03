import { View } from 'react-native';

import { GoalWeightChip } from '@/features/target-weight/ui/GoalWeightChip';
import {
  CompletedWeightLog,
  type CompletedWeightLogRecord,
} from '@/features/today/ui/CompletedWeightLog';
import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import { DailyRhythmCard } from '@/features/today/ui/DailyRhythmCard';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import type { AppLocale } from '@/shared/constants/translations';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import type { WeightDeltaTone } from '@/shared/utils/weightDeltaTone';

import { styles } from './TodayCompletedOverview.styles';

type TodayCompletedOverviewProps = {
  bmiUnavailableLabel: string;
  comparisonNote: string;
  comparisonNoteWeight: 'regular' | 'medium';
  dateLabel: string;
  editLabel: string;
  estimatedBmiLabel: string;
  eveningRecord: CompletedWeightLogRecord;
  fonts: LocalizedFontFamilies;
  locale: AppLocale;
  goalLabel: string;
  goalValue: string;
  headline: string;
  morningRecord: CompletedWeightLogRecord;
  morningWeightKilograms: string;
  overnightFormula: string;
  overnightLabel: string;
  overnightTone: WeightDeltaTone;
  overnightValue: string;
  onEveningRecordPress: () => void;
  onGoalPress: () => void;
  onMorningRecordPress: () => void;
  rhythmCompleteDescription: string;
  rhythmEveningLabel: string;
  rhythmMissingDescription: string;
  rhythmMissingValueLabel: string;
  rhythmMorningLabel: string;
  rhythmPreviousEveningLabel: string;
  rhythmTitle: string;
  sameDayFormula: string;
  sameDayLabel: string;
  sameDayTone: WeightDeltaTone;
  sameDayValue: string;
  previousEveningWeightKilograms: string | null;
  eveningWeightKilograms: string;
  weightLabel: string;
  weightUnit: AppWeightUnit;
  weightUnitSymbol: string;
};

export function TodayCompletedOverview({
  bmiUnavailableLabel,
  comparisonNote,
  comparisonNoteWeight,
  dateLabel,
  editLabel,
  estimatedBmiLabel,
  eveningRecord,
  fonts,
  locale,
  goalLabel,
  goalValue,
  headline,
  morningRecord,
  morningWeightKilograms,
  overnightFormula,
  overnightLabel,
  overnightTone,
  overnightValue,
  onEveningRecordPress,
  onGoalPress,
  onMorningRecordPress,
  rhythmCompleteDescription,
  rhythmEveningLabel,
  rhythmMissingDescription,
  rhythmMissingValueLabel,
  rhythmMorningLabel,
  rhythmPreviousEveningLabel,
  rhythmTitle,
  sameDayFormula,
  sameDayLabel,
  sameDayTone,
  sameDayValue,
  previousEveningWeightKilograms,
  eveningWeightKilograms,
  weightLabel,
  weightUnit,
  weightUnitSymbol,
}: TodayCompletedOverviewProps) {
  return (
    <View>
      <View style={styles.contextRow}>
        <ScriptAwareText fonts={fonts} style={styles.date}>
          {dateLabel}
        </ScriptAwareText>
        <GoalWeightChip fonts={fonts} label={goalLabel} onPress={onGoalPress} value={goalValue} />
      </View>

      <View style={styles.body}>
        <DailyRecordProgress
          completedCount={2}
          fonts={fonts}
          label={headline}
          testID="today.record-progress"
          variant="headline"
        />

        <WeightComparisonSummary
          allowNoteWrap
          fonts={fonts}
          locale={locale}
          note={comparisonNote}
          noteWeight={comparisonNoteWeight}
          overnightFormula={overnightFormula}
          overnightLabel={overnightLabel}
          overnightTone={overnightTone}
          overnightValue={overnightValue}
          sameDayFormula={sameDayFormula}
          sameDayLabel={sameDayLabel}
          sameDayTone={sameDayTone}
          sameDayValue={sameDayValue}
        />

        <DailyRhythmCard
          completeDescription={rhythmCompleteDescription}
          eveningLabel={rhythmEveningLabel}
          eveningWeight={eveningWeightKilograms}
          fonts={fonts}
          missingDescription={rhythmMissingDescription}
          missingValueLabel={rhythmMissingValueLabel}
          morningLabel={rhythmMorningLabel}
          morningWeight={morningWeightKilograms}
          previousEveningLabel={rhythmPreviousEveningLabel}
          previousEveningWeight={previousEveningWeightKilograms}
          title={rhythmTitle}
          weightUnit={weightUnit}
        />

        <CompletedWeightLog
          bmiUnavailableLabel={bmiUnavailableLabel}
          editLabel={editLabel}
          estimatedBmiLabel={estimatedBmiLabel}
          eveningRecord={eveningRecord}
          fonts={fonts}
          morningRecord={morningRecord}
          onEveningPress={onEveningRecordPress}
          onMorningPress={onMorningRecordPress}
          weightLabel={weightLabel}
          weightUnit={weightUnitSymbol}
        />
      </View>
    </View>
  );
}
