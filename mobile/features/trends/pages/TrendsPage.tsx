import { ScrollView, View } from 'react-native';

import { useTrendsPage } from '@/features/trends/hooks/useTrendsPage';
import { TREND_PERIODS } from '@/features/trends/types';
import { TrendChartCard } from '@/features/trends/ui/TrendChartCard';
import { TrendInsightCard } from '@/features/trends/ui/TrendInsightCard';
import { TrendPeriodControl } from '@/features/trends/ui/TrendPeriodControl';
import { type TrendStat, TrendStatsRow } from '@/features/trends/ui/TrendStatsRow';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './TrendsPage.styles';

export default function TrendsPage() {
  const { fonts, locale, t } = useAppTranslation();
  const { handlePeriodChange, period, periodLabel, targetWeight } = useTrendsPage(locale);
  const isWeek = period === TREND_PERIODS.WEEK;
  const goalText = `${t('trends.goalLabel')} ${targetWeight} ${t('targetWeight.unit')}`;
  const stats: readonly TrendStat[] = [
    {
      emphasized: true,
      label: isWeek ? t('trends.weeklyAverageLabel') : t('trends.monthlyAverageLabel'),
      value: t('trends.averageValue'),
    },
    {
      emphasized: false,
      label: t('trends.fluctuationLabel'),
      value: isWeek ? t('trends.weeklyFluctuationValue') : t('trends.monthlyFluctuationValue'),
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
            comparisonLabel={isWeek ? t('trends.weeklyComparison') : t('trends.monthlyComparison')}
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
            body={isWeek ? t('trends.weeklyInsightBody') : t('trends.monthlyInsightBody')}
            fonts={fonts}
            title={isWeek ? t('trends.weeklyInsightTitle') : t('trends.monthlyInsightTitle')}
          />
        </View>
      </ScrollView>
    </AppTabScene>
  );
}
