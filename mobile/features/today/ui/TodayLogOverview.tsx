import { Pressable, Text, View } from 'react-native';

import {
  type DailyRecordCount,
  DailyRecordProgress,
} from '@/features/today/ui/DailyRecordProgress';
import { WeightPeriodBadge } from '@/features/today/ui/WeightPeriodBadge';
import type { WeightPeriod } from '@/features/today/ui/WeightPeriodIcon';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TodayLogOverview.styles';

type WeightEntrySectionProps = {
  actionLabel: string;
  fonts: LocalizedFontFamilies;
  onPress: () => void;
  period: WeightPeriod;
  recommendation: string;
  testID?: string;
  title: string;
  weightPlaceholder: string;
  weightUnit: string;
};

function WeightEntrySection({
  actionLabel,
  fonts,
  onPress,
  period,
  recommendation,
  testID,
  title,
  weightPlaceholder,
  weightUnit,
}: WeightEntrySectionProps) {
  const entryButtonLabel = `${actionLabel} ›`;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.weightTypeIconSlot}>
          <WeightPeriodBadge period={period} />
        </View>
        <View style={styles.meta}>
          <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="medium">
            {title}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.recommendation}>
            {recommendation}
          </ScriptAwareText>
        </View>
      </View>

      <View style={styles.valueRow}>
        <Text
          accessibilityLabel={`${weightPlaceholder} ${weightUnit}`}
          style={styles.weightPlaceholder}
        >
          {weightPlaceholder}
          <ScriptAwareText fonts={fonts} style={styles.weightUnit} weight="medium">
            {` ${weightUnit}`}
          </ScriptAwareText>
        </Text>
        <Pressable
          accessibilityLabel={actionLabel}
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [styles.entryButton, pressed && styles.entryButtonPressed]}
          testID={testID}
        >
          <ScriptAwareText fonts={fonts} style={styles.entryButtonText}>
            {entryButtonLabel}
          </ScriptAwareText>
        </Pressable>
      </View>

      <View style={styles.divider} />
    </View>
  );
}

type TodayLogOverviewProps = {
  completedRecordCount: DailyRecordCount;
  enterWeightLabel: string;
  eveningRecommendation: string;
  eveningWeightLabel: string;
  fonts: LocalizedFontFamilies;
  goalProgressLabel: string;
  goalProgressValue: string;
  goalRemainingLabel: string;
  goalRemainingValue: string;
  morningRecommendation: string;
  morningWeightLabel: string;
  onEveningWeightPress: () => void;
  onMorningWeightPress: () => void;
  recordProgressLabel: string;
  weightPlaceholder: string;
  weightUnit: string;
};

export function TodayLogOverview({
  completedRecordCount,
  enterWeightLabel,
  eveningRecommendation,
  eveningWeightLabel,
  fonts,
  goalProgressLabel,
  goalProgressValue,
  goalRemainingLabel,
  goalRemainingValue,
  morningRecommendation,
  morningWeightLabel,
  onEveningWeightPress,
  onMorningWeightPress,
  recordProgressLabel,
  weightPlaceholder,
  weightUnit,
}: TodayLogOverviewProps) {
  const goalProgressText = `${goalProgressLabel}${goalProgressValue}`;
  const goalRemainingText = `${goalRemainingLabel}${goalRemainingValue}`;

  return (
    <View style={styles.container}>
      <DailyRecordProgress
        completedCount={completedRecordCount}
        fonts={fonts}
        label={recordProgressLabel}
        testID="today.record-progress"
      />

      <WeightEntrySection
        actionLabel={enterWeightLabel}
        fonts={fonts}
        onPress={onMorningWeightPress}
        period="morning"
        recommendation={morningRecommendation}
        testID="today.morning-weight.enter"
        title={morningWeightLabel}
        weightPlaceholder={weightPlaceholder}
        weightUnit={weightUnit}
      />

      <WeightEntrySection
        actionLabel={enterWeightLabel}
        fonts={fonts}
        onPress={onEveningWeightPress}
        period="evening"
        recommendation={eveningRecommendation}
        testID="today.evening-weight.enter"
        title={eveningWeightLabel}
        weightPlaceholder={weightPlaceholder}
        weightUnit={weightUnit}
      />

      <View style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <ScriptAwareText fonts={fonts} style={styles.goalLabel}>
            {goalProgressText}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.goalRemaining}>
            {goalRemainingText}
          </ScriptAwareText>
        </View>
        <View style={styles.goalProgressTrack}>
          <View style={styles.goalProgressFill} />
        </View>
      </View>
    </View>
  );
}
