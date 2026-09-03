import { Animated, ScrollView, View } from 'react-native';

import { useTrendsPage } from '@/features/trends/hooks/useTrendsPage';
import { TrendChartCard } from '@/features/trends/ui/TrendChartCard';
import { TrendInsightCard } from '@/features/trends/ui/TrendInsightCard';
import { TrendPeriodControl } from '@/features/trends/ui/TrendPeriodControl';
import { TrendStatsRow } from '@/features/trends/ui/TrendStatsRow';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendsPage.styles';

export default function TrendsPage() {
  const {
    error,
    fonts,
    handlePeriodChange,
    isPeriodSwitching,
    languagePreference,
    periodPanHandlers,
    period,
    periodTranslateX,
    retry,
    viewModel,
  } = useTrendsPage();

  if (error) {
    return (
      <AppDataErrorView languagePreference={languagePreference} onRetry={retry} variant="tab" />
    );
  }

  if (!viewModel) {
    return <AppDataLoadingView languagePreference={languagePreference} variant="tab" />;
  }

  return (
    <AppTabScene>
      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        directionalLockEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.header}>
          <ScriptAwareText fonts={fonts} style={styles.title} weight="bold">
            {viewModel.title}
          </ScriptAwareText>
          <View style={styles.goalChip}>
            <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.goalText}>
              {viewModel.goalText}
            </ScriptAwareText>
          </View>
        </View>

        <View style={styles.body}>
          <TrendPeriodControl
            fonts={fonts}
            monthLabel={viewModel.monthLabel}
            onChange={handlePeriodChange}
            value={period}
            weekLabel={viewModel.weekLabel}
          />

          <View style={styles.transitionViewport}>
            <Animated.View
              pointerEvents={isPeriodSwitching ? 'none' : 'auto'}
              style={[styles.transitionContent, { transform: [{ translateX: periodTranslateX }] }]}
              {...periodPanHandlers}
            >
              <TrendChartCard
                axisLabels={viewModel.axisLabels}
                chartModel={viewModel.chartModel}
                comparisonLabel={viewModel.comparisonLabel}
                comparisonTone={viewModel.comparisonTone}
                emptyLabel={viewModel.emptyChartLabel}
                eveningLegend={viewModel.eveningLegend}
                fonts={fonts}
                morningLegend={viewModel.morningLegend}
                periodLabel={viewModel.periodLabel}
                recordCountLabel={viewModel.recordCountLabel}
              />

              <TrendStatsRow fonts={fonts} stats={viewModel.stats} />

              <TrendInsightCard
                body={viewModel.insight.body}
                fonts={fonts}
                title={viewModel.insight.title}
              />
            </Animated.View>
          </View>
        </View>
      </ScrollView>
    </AppTabScene>
  );
}
