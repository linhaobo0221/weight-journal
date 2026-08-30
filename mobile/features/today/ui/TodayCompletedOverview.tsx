import { View } from 'react-native';

import { CompletedWeightLog } from '@/features/today/ui/CompletedWeightLog';
import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import { TomorrowInsightCard } from '@/features/today/ui/TomorrowInsightCard';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayCompletedOverview.styles';

type TodayCompletedOverviewProps = {
  comparisonNote: string;
  comparisonNoteWeight: 'regular' | 'medium';
  dateLabel: string;
  eveningRecordLabel: string;
  eveningWeight: string;
  fonts: LocalizedFontFamilies;
  goalLabel: string;
  goalValue: string;
  headline: string;
  morningRecordLabel: string;
  morningWeight: string;
  overnightFormula: string;
  overnightLabel: string;
  overnightValue: string;
  progressLabel: string;
  sameDayFormula: string;
  sameDayLabel: string;
  sameDayValue: string;
  tomorrowAction: string;
  tomorrowCaption: string;
  tomorrowTitle: string;
};

export function TodayCompletedOverview({
  comparisonNote,
  comparisonNoteWeight,
  dateLabel,
  eveningRecordLabel,
  eveningWeight,
  fonts,
  goalLabel,
  goalValue,
  headline,
  morningRecordLabel,
  morningWeight,
  overnightFormula,
  overnightLabel,
  overnightValue,
  progressLabel,
  sameDayFormula,
  sameDayLabel,
  sameDayValue,
  tomorrowAction,
  tomorrowCaption,
  tomorrowTitle,
}: TodayCompletedOverviewProps) {
  const goalText = `${goalLabel} ${goalValue}`;

  return (
    <View>
      <View style={styles.contextRow}>
        <ScriptAwareText fonts={fonts} style={styles.date}>
          {dateLabel}
        </ScriptAwareText>
        <View style={styles.goalChip}>
          <ScriptAwareText fonts={fonts} style={styles.goalChipText}>
            {goalText}
          </ScriptAwareText>
        </View>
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
          fonts={fonts}
          note={comparisonNote}
          noteWeight={comparisonNoteWeight}
          overnightFormula={overnightFormula}
          overnightLabel={overnightLabel}
          overnightValue={overnightValue}
          sameDayFormula={sameDayFormula}
          sameDayLabel={sameDayLabel}
          sameDayValue={sameDayValue}
        />

        <CompletedWeightLog
          eveningLabel={eveningRecordLabel}
          eveningWeight={eveningWeight}
          fonts={fonts}
          morningLabel={morningRecordLabel}
          morningWeight={morningWeight}
        />

        <TomorrowInsightCard
          action={tomorrowAction}
          caption={tomorrowCaption}
          fonts={fonts}
          title={tomorrowTitle}
        />
      </View>
    </View>
  );
}
