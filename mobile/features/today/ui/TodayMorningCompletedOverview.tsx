import { Pressable, Text, View } from 'react-native';

import { DailyRecordProgress } from '@/features/today/ui/DailyRecordProgress';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayMorningCompletedOverview.styles';

type TodayMorningCompletedOverviewProps = {
  comparisonLabel: string;
  comparisonValue: string;
  dateLabel: string;
  editLabel: string;
  eveningActionLabel: string;
  eveningHint: string;
  eveningTimeRange: string;
  eveningWeightLabel: string;
  fonts: LocalizedFontFamilies;
  goalLabel: string;
  goalValue: string;
  headline: string;
  morningSummaryLabel: string;
  morningTimeLabel: string;
  morningWeightLabel: string;
  onEveningWeightPress: () => void;
  onMorningEditPress: () => void;
  progressLabel: string;
  todayLabel: string;
  weight: string;
  weightPlaceholder: string;
  weightUnit: string;
};

export function TodayMorningCompletedOverview({
  comparisonLabel,
  comparisonValue,
  dateLabel,
  editLabel,
  eveningActionLabel,
  eveningHint,
  eveningTimeRange,
  eveningWeightLabel,
  fonts,
  goalLabel,
  goalValue,
  headline,
  morningSummaryLabel,
  morningTimeLabel,
  morningWeightLabel,
  onEveningWeightPress,
  onMorningEditPress,
  progressLabel,
  todayLabel,
  weight,
  weightPlaceholder,
  weightUnit,
}: TodayMorningCompletedOverviewProps) {
  const goalText = `${goalLabel} ${goalValue}`;
  const weightText = `${weight} ${weightUnit}`;
  const comparisonText = `${comparisonLabel} ${comparisonValue}`;
  const recordTimeText = `${todayLabel} ${morningTimeLabel}`;
  const eveningActionText = `${eveningActionLabel} ›`;
  const editText = `${editLabel} ›`;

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
          completedCount={1}
          fonts={fonts}
          label={progressLabel}
          testID="today.record-progress"
        />

        <View style={styles.summaryCard}>
          <View style={styles.summaryStats}>
            <ScriptAwareText fonts={fonts} style={styles.summaryLabel}>
              {morningSummaryLabel}
            </ScriptAwareText>
            <Text style={styles.summaryWeight}>{weightText}</Text>
          </View>
          <View style={styles.comparisonBadge}>
            <ScriptAwareText fonts={fonts} style={styles.comparisonText}>
              {comparisonText}
            </ScriptAwareText>
          </View>
        </View>

        <Pressable
          accessibilityLabel={`${morningWeightLabel}, ${weightText}, ${editLabel}`}
          accessibilityRole="button"
          onPress={onMorningEditPress}
          style={({ pressed }) => [styles.recordCard, pressed && styles.recordCardPressed]}
          testID="today.morning-weight.edit"
        >
          <View style={styles.recordHeader}>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={styles.morningBadge}
            />
            <View style={styles.recordMeta}>
              <ScriptAwareText fonts={fonts} style={styles.recordTitle} weight="medium">
                {morningWeightLabel}
              </ScriptAwareText>
              <ScriptAwareText fonts={fonts} style={styles.recordTime}>
                {recordTimeText}
              </ScriptAwareText>
            </View>
          </View>
          <Text style={styles.recordWeight}>{weightText}</Text>
          <ScriptAwareText fonts={fonts} style={styles.recordEditLabel}>
            {editText}
          </ScriptAwareText>
        </Pressable>

        <View style={styles.eveningTaskCard}>
          <View style={styles.eveningHeader}>
            <View style={styles.eveningLabelGroup}>
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={styles.eveningBadge}
              />
              <ScriptAwareText fonts={fonts} style={styles.eveningTitle} weight="medium">
                {eveningWeightLabel}
              </ScriptAwareText>
            </View>
            <ScriptAwareText fonts={fonts} style={styles.eveningTimeRange}>
              {eveningTimeRange}
            </ScriptAwareText>
          </View>

          <View style={styles.eveningPrompt}>
            <Text
              accessibilityLabel={`${weightPlaceholder} ${weightUnit}`}
              style={styles.weightPlaceholder}
            >
              {weightPlaceholder}
              <Text style={styles.weightPlaceholderUnit}> {weightUnit}</Text>
            </Text>
            <Pressable
              accessibilityLabel={eveningActionLabel}
              accessibilityRole="button"
              hitSlop={8}
              onPress={onEveningWeightPress}
              style={({ pressed }) => [
                styles.eveningAction,
                pressed && styles.eveningActionPressed,
              ]}
              testID="today.evening-weight.enter"
            >
              <ScriptAwareText fonts={fonts} style={styles.eveningActionText}>
                {eveningActionText}
              </ScriptAwareText>
            </Pressable>
          </View>
        </View>

        <ScriptAwareText fonts={fonts} style={styles.eveningHint}>
          {eveningHint}
        </ScriptAwareText>
      </View>
    </View>
  );
}
