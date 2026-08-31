import { ScrollView, View } from 'react-native';

import { useTrendsPage } from '@/features/trends/hooks/useTrendsPage';
import { TREND_PERIODS } from '@/features/trends/types';
import { TrendChartCard } from '@/features/trends/ui/TrendChartCard';
import { TrendInsightCard } from '@/features/trends/ui/TrendInsightCard';
import { TrendPeriodControl } from '@/features/trends/ui/TrendPeriodControl';
import { type TrendStat, TrendStatsRow } from '@/features/trends/ui/TrendStatsRow';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import {
  formatEmbeddedKilogramText,
  formatWeightAxisValue,
  formatWeightWithUnit,
  getEffectiveWeightUnit,
} from '@/shared/utils/weightUnits';

import { styles } from './TrendsPage.styles';

export default function TrendsPage() {
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation();
  const { handlePeriodChange, period, periodLabel, settingsQuery } = useTrendsPage(locale);

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="tab" />;
  }

  const { targetWeight } = settingsQuery.data;
  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, systemLanguageCode);
  const isWeek = period === TREND_PERIODS.WEEK;
  const goalText = `${t('trends.goalLabel')} ${formatWeightWithUnit(targetWeight, weightUnit)}`;
  const stats: readonly TrendStat[] = [
    {
      emphasized: true,
      label: isWeek ? t('trends.weeklyAverageLabel') : t('trends.monthlyAverageLabel'),
      value: formatEmbeddedKilogramText(t('trends.averageValue'), weightUnit),
    },
    {
      emphasized: false,
      label: t('trends.fluctuationLabel'),
      value: formatEmbeddedKilogramText(
        isWeek ? t('trends.weeklyFluctuationValue') : t('trends.monthlyFluctuationValue'),
        weightUnit,
      ),
    },
    {
      emphasized: true,
      label: t('trends.completionRateLabel'),
      value: isWeek ? t('trends.weeklyCompletionRate') : t('trends.monthlyCompletionRate'),
    },
  ];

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
            {t('trends.title')}
          </ScriptAwareText>
          <View style={styles.goalChip}>
            <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.goalText}>
              {goalText}
            </ScriptAwareText>
          </View>
        </View>

        <View style={styles.body}>
          <TrendPeriodControl
            fonts={fonts}
            monthLabel={t('trends.month')}
            onChange={handlePeriodChange}
            value={period}
            weekLabel={t('trends.week')}
          />

          <TrendChartCard
            axisLabels={[
              formatWeightAxisValue(63, weightUnit),
              formatWeightAxisValue(62, weightUnit),
              formatWeightAxisValue(61, weightUnit),
            ]}
            comparisonLabel={formatEmbeddedKilogramText(
              isWeek ? t('trends.weeklyComparison') : t('trends.monthlyComparison'),
              weightUnit,
            )}
            eveningLegend={t('trends.eveningLegend')}
            fonts={fonts}
            morningLegend={t('trends.morningLegend')}
            period={period}
            periodLabel={periodLabel}
            recordCountLabel={
              isWeek ? t('trends.weeklyRecordCount') : t('trends.monthlyRecordCount')
            }
          />

          <TrendStatsRow fonts={fonts} stats={stats} />

          <TrendInsightCard
            body={formatEmbeddedKilogramText(
              isWeek ? t('trends.weeklyInsightBody') : t('trends.monthlyInsightBody'),
              weightUnit,
            )}
            fonts={fonts}
            title={isWeek ? t('trends.weeklyInsightTitle') : t('trends.monthlyInsightTitle')}
          />
        </View>
      </ScrollView>
    </AppTabScene>
  );
}
