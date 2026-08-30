import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';

import { styles } from './TodayLogOverview.styles';

type WeightEntrySectionProps = {
  actionLabel: string;
  enabled: boolean;
  fonts: LocalizedFontFamilies;
  onPress?: () => void;
  recommendation: string;
  testID?: string;
  title: string;
  weightPlaceholder: string;
};

function WeightEntrySection({
  actionLabel,
  enabled,
  fonts,
  onPress,
  recommendation,
  testID,
  title,
  weightPlaceholder,
}: WeightEntrySectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.weightTypePlaceholder}
        />
        <View style={styles.meta}>
          <Text style={[styles.sectionTitle, { fontFamily: fonts.medium }]}>{title}</Text>
          <Text style={[styles.recommendation, { fontFamily: fonts.regular }]}>
            {recommendation}
          </Text>
        </View>
      </View>

      <View style={styles.valueRow}>
        <Text style={styles.weightPlaceholder}>{weightPlaceholder}</Text>
        {enabled ? (
          <Pressable
            accessibilityLabel={actionLabel}
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }) => [styles.entryButton, pressed && styles.entryButtonPressed]}
            testID={testID}
          >
            <Text style={[styles.entryButtonText, { fontFamily: fonts.regular }]}>
              {actionLabel} ›
            </Text>
          </Pressable>
        ) : (
          <View style={styles.notRecordedPill}>
            <Text style={[styles.notRecordedText, { fontFamily: fonts.regular }]}>
              {actionLabel}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.divider} />
    </View>
  );
}

type TodayLogOverviewProps = {
  count: string;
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
  notRecordedLabel: string;
  onMorningWeightPress: () => void;
  remainingRecords: string;
  weightPlaceholder: string;
};

export function TodayLogOverview({
  count,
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
  notRecordedLabel,
  onMorningWeightPress,
  remainingRecords,
  weightPlaceholder,
}: TodayLogOverviewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.tracker}>
        <View style={styles.progressRow}>
          <Text style={[styles.progressLabel, { fontFamily: fonts.medium }]}>
            {remainingRecords}
          </Text>
          <Text style={[styles.progressValue, { fontFamily: fonts.medium }]}>{count}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <WeightEntrySection
        actionLabel={enterWeightLabel}
        enabled
        fonts={fonts}
        onPress={onMorningWeightPress}
        recommendation={morningRecommendation}
        testID="today.morning-weight.enter"
        title={morningWeightLabel}
        weightPlaceholder={weightPlaceholder}
      />

      <WeightEntrySection
        actionLabel={notRecordedLabel}
        enabled={false}
        fonts={fonts}
        recommendation={eveningRecommendation}
        title={eveningWeightLabel}
        weightPlaceholder={weightPlaceholder}
      />

      <View style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <Text style={[styles.goalLabel, { fontFamily: fonts.regular }]}>
            {goalProgressLabel}
            <Text style={styles.dataCaption}>{goalProgressValue}</Text>
          </Text>
          <Text style={[styles.goalRemaining, { fontFamily: fonts.regular }]}>
            {goalRemainingLabel}
            <Text style={styles.dataCaption}>{goalRemainingValue}</Text>
          </Text>
        </View>
        <View style={styles.goalProgressTrack}>
          <View style={styles.goalProgressFill} />
        </View>
      </View>
    </View>
  );
}
