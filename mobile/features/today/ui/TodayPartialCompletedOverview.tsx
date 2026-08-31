import { Pressable, Text, View } from 'react-native';

import { GoalWeightChip } from '@/features/target-weight/ui/GoalWeightChip';
import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import { WeightPeriodBadge } from '@/features/today/ui/WeightPeriodBadge';
import type { WeightEntryPeriod } from '@/features/weight-entry/types';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayPartialCompletedOverview.styles';

type TodayPartialCompletedOverviewProps = {
  comparisonLabel?: string;
  comparisonValue?: string;
  completedPeriod: WeightEntryPeriod;
  completedSummaryLabel: string;
  completedTimeLabel: string;
  completedWeightLabel: string;
  dateLabel: string;
  editLabel: string;
  fonts: LocalizedFontFamilies;
  goalLabel: string;
  goalValue: string;
  headline: string;
  onCompletedEditPress: () => void;
  onGoalPress: () => void;
  onPendingWeightPress: () => void;
  pendingActionLabel: string;
  pendingHint: string;
  pendingPeriod: WeightEntryPeriod;
  pendingTimeRange: string;
  pendingWeightLabel: string;
  progressLabel: string;
  todayLabel: string;
  weight: string;
  weightPlaceholder: string;
  weightUnit: string;
};

/** Shared one-record state. Morning-first remains the formal A04 visual state. */
export function TodayPartialCompletedOverview({
  comparisonLabel,
  comparisonValue,
  completedPeriod,
  completedSummaryLabel,
  completedTimeLabel,
  completedWeightLabel,
  dateLabel,
  editLabel,
  fonts,
  goalLabel,
  goalValue,
  headline,
  onCompletedEditPress,
  onGoalPress,
  onPendingWeightPress,
  pendingActionLabel,
  pendingHint,
  pendingPeriod,
  pendingTimeRange,
  pendingWeightLabel,
  progressLabel,
  todayLabel,
  weight,
  weightPlaceholder,
  weightUnit,
}: TodayPartialCompletedOverviewProps) {
  const weightText = `${weight} ${weightUnit}`;
  const comparisonText =
    comparisonLabel && comparisonValue ? `${comparisonLabel} ${comparisonValue}` : null;
  const recordTimeText = `${todayLabel} ${completedTimeLabel}`;
  const pendingActionText = `${pendingActionLabel} ›`;
  const editText = `${editLabel} ›`;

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
          completedCount={1}
          fonts={fonts}
          label={progressLabel}
          testID="today.record-progress"
        />

        <View style={styles.summaryCard}>
          <View style={styles.summaryStats}>
            <ScriptAwareText fonts={fonts} style={styles.summaryLabel}>
              {completedSummaryLabel}
            </ScriptAwareText>
            <ScriptAwareText fonts={fonts} style={styles.summaryWeight} weight="bold">
              {weightText}
            </ScriptAwareText>
          </View>
          {comparisonText ? (
            <View style={styles.comparisonBadge}>
              <ScriptAwareText fonts={fonts} style={styles.comparisonText}>
                {comparisonText}
              </ScriptAwareText>
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityLabel={`${completedWeightLabel}, ${weightText}, ${editLabel}`}
          accessibilityRole="button"
          onPress={onCompletedEditPress}
          style={({ pressed }) => [styles.recordCard, pressed && styles.recordCardPressed]}
          testID={`today.${completedPeriod}-weight.edit`}
        >
          <View style={styles.recordHeader}>
            <WeightPeriodBadge period={completedPeriod} />
            <View style={styles.recordMeta}>
              <ScriptAwareText fonts={fonts} style={styles.recordTitle} weight="medium">
                {completedWeightLabel}
              </ScriptAwareText>
              <ScriptAwareText fonts={fonts} style={styles.recordTime}>
                {recordTimeText}
              </ScriptAwareText>
            </View>
          </View>
          <ScriptAwareText fonts={fonts} style={styles.recordWeight} weight="bold">
            {weightText}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.recordEditLabel}>
            {editText}
          </ScriptAwareText>
        </Pressable>

        <View style={styles.eveningTaskCard}>
          <View style={styles.eveningHeader}>
            <View style={styles.eveningLabelGroup}>
              <WeightPeriodBadge period={pendingPeriod} />
              <ScriptAwareText fonts={fonts} style={styles.eveningTitle} weight="medium">
                {pendingWeightLabel}
              </ScriptAwareText>
            </View>
            <ScriptAwareText fonts={fonts} style={styles.eveningTimeRange}>
              {pendingTimeRange}
            </ScriptAwareText>
          </View>

          <View style={styles.eveningPrompt}>
            <Text
              accessibilityLabel={`${weightPlaceholder} ${weightUnit}`}
              style={styles.weightPlaceholder}
            >
              {weightPlaceholder}
              <ScriptAwareText fonts={fonts} style={styles.weightPlaceholderUnit} weight="medium">
                {` ${weightUnit}`}
              </ScriptAwareText>
            </Text>
            <Pressable
              accessibilityLabel={pendingActionLabel}
              accessibilityRole="button"
              hitSlop={8}
              onPress={onPendingWeightPress}
              style={({ pressed }) => [
                styles.eveningAction,
                pressed && styles.eveningActionPressed,
              ]}
              testID={`today.${pendingPeriod}-weight.enter`}
            >
              <ScriptAwareText fonts={fonts} style={styles.eveningActionText}>
                {pendingActionText}
              </ScriptAwareText>
            </Pressable>
          </View>
        </View>

        <ScriptAwareText fonts={fonts} style={styles.eveningHint}>
          {pendingHint}
        </ScriptAwareText>
      </View>
    </View>
  );
}
