import { View } from 'react-native';

import { GoalWeightChip } from '@/features/target-weight/ui/GoalWeightChip';
import { CompletedWeightLog } from '@/features/today/ui/CompletedWeightLog';
import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import { DailyRhythmCard } from '@/features/today/ui/DailyRhythmCard';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import type { AppWeightUnit } from '@/infra/app-data/appDataTypes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import type { WeightDeltaTone } from '@/shared/utils/weightDeltaTone';

import { styles } from './TodayCompletedOverview.styles';

type TodayCompletedOverviewProps = {
  comparisonNote: string;
  comparisonNoteWeight: 'regular' | 'medium';
  dateLabel: string;
  editLabel: string;
  eveningRecordLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  goalLabel: string;
  goalValue: string;
  headline: string;
  morningRecordLabel: string;
  morningWeight: string;
  morningWeightKilograms: string;
  overnightFormula: string;
  overnightLabel: string;
  overnightTone: WeightDeltaTone;
  overnightValue: string;
  onEveningRecordPress: () => void;
  onGoalPress: () => void;
  onMorningRecordPress: () => void;
  progressLabel: string;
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
  weightUnit: AppWeightUnit;
};

export function TodayCompletedOverview({
  comparisonNote,
  comparisonNoteWeight,
  dateLabel,
  editLabel,
  eveningRecordLabel,
  eveningWeight,
  fonts,
  goalLabel,
  goalValue,
  headline,
  morningRecordLabel,
  morningWeight,
  morningWeightKilograms,
  overnightFormula,
  overnightLabel,
  overnightTone,
  overnightValue,
  onEveningRecordPress,
  onGoalPress,
  onMorningRecordPress,
  progressLabel,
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
  weightUnit,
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
        <ScriptAwareText fonts={fonts} style={styles.headline} weight="bold">
          {headline}
        </ScriptAwareText>

        <DailyRecordProgress
          completedCount={2}
          fonts={fonts}
          label={progressLabel}
          testID="today.record-progress"
        />

        <WeightComparisonSummary
          allowNoteWrap
          fonts={fonts}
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
          editLabel={editLabel}
          eveningLabel={eveningRecordLabel}
          eveningWeight={eveningWeight}
          fonts={fonts}
          morningLabel={morningRecordLabel}
          morningWeight={morningWeight}
          onEveningPress={onEveningRecordPress}
          onMorningPress={onMorningRecordPress}
        />
      </View>
    </View>
  );
}
