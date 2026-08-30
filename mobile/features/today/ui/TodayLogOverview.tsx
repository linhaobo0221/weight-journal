import { Pressable, Text, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';

import { styles } from './TodayLogOverview.styles';

type WeightEntrySectionProps = {
  actionLabel: string;
  fonts: LocalizedFontFamilies;
  onPress: () => void;
  recommendation: string;
  testID?: string;
  title: string;
  weightPlaceholder: string;
};

function WeightEntrySection({
  actionLabel,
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
      </View>

      <View style={styles.divider} />
    </View>
  );
}

type TodayLogOverviewProps = {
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
  onWeightPress: () => void;
  weightPlaceholder: string;
};

export function TodayLogOverview({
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
  onWeightPress,
  weightPlaceholder,
}: TodayLogOverviewProps) {
  return (
    <View style={styles.container}>
      <WeightEntrySection
        actionLabel={enterWeightLabel}
        fonts={fonts}
        onPress={onWeightPress}
        recommendation={morningRecommendation}
        testID="today.morning-weight.enter"
        title={morningWeightLabel}
        weightPlaceholder={weightPlaceholder}
      />

      <WeightEntrySection
        actionLabel={enterWeightLabel}
        fonts={fonts}
        onPress={onWeightPress}
        recommendation={eveningRecommendation}
        testID="today.evening-weight.enter"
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
