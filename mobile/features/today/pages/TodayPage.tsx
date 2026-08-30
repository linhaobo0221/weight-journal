import { ScrollView } from 'react-native';

import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { TodayMorningCompletedOverview } from '@/features/today/ui/TodayMorningCompletedOverview';
import { isSameCalendarDay } from '@/features/today/utils/isSameCalendarDay';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';

import { styles } from './TodayPage.styles';

export default function TodayPage() {
  const { fonts, locale, t } = useAppTranslation();
  const { morningRecord } = useTodayRecord();
  const {
    currentDate,
    dateLabel,
    greetingKey,
    handleEveningWeightPress,
    handleMorningWeightPress,
    timeZone,
  } = useTodayPage(locale);
  const activeMorningRecord =
    morningRecord && isSameCalendarDay(morningRecord.recordedAt, currentDate, timeZone)
      ? morningRecord
      : null;

  return (
    <AppTabScene>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {activeMorningRecord ? (
          <TodayMorningCompletedOverview
            comparisonLabel={t('today.comparisonToYesterday')}
            comparisonValue={t('today.comparisonToYesterdayValue')}
            dateLabel={dateLabel}
            editLabel={t('today.morningRecordEditable')}
            eveningActionLabel={t('today.enterEveningWeight')}
            eveningHint={t('today.eveningCompletionHint')}
            eveningTimeRange={t('today.eveningTimeRange')}
            eveningWeightLabel={t('today.eveningWeight')}
            fonts={fonts}
            goalLabel={t('today.goalChipLabel')}
            goalValue={t('today.goalChipValue')}
            headline={t('today.morningSavedHeadline')}
            morningSummaryLabel={t('today.todayMorningWeight')}
            morningTimeLabel={formatDeviceTime(activeMorningRecord.recordedAt, locale, timeZone)}
            morningWeightLabel={t('today.morningWeight')}
            onEveningWeightPress={handleEveningWeightPress}
            onMorningEditPress={handleMorningWeightPress}
            progressLabel={t('today.recordsRemainingOne')}
            todayLabel={t('today.todayLabel')}
            weight={activeMorningRecord.weight}
            weightPlaceholder={t('today.weightPlaceholder')}
            weightUnit={t('today.weightUnit')}
          />
        ) : (
          <>
            <TodayHeader date={dateLabel} fonts={fonts} greeting={t(greetingKey)} />
            <TodayLogOverview
              completedRecordCount={0}
              enterWeightLabel={t('today.enterWeight')}
              eveningRecommendation={t('today.eveningRecommendation')}
              eveningWeightLabel={t('today.eveningWeight')}
              fonts={fonts}
              goalProgressLabel={t('today.goalProgressLabel')}
              goalProgressValue={t('today.goalProgressValue')}
              goalRemainingLabel={t('today.goalRemainingLabel')}
              goalRemainingValue={t('today.goalRemainingValue')}
              morningRecommendation={t('today.morningRecommendation')}
              morningWeightLabel={t('today.morningWeight')}
              onEveningWeightPress={handleEveningWeightPress}
              onMorningWeightPress={handleMorningWeightPress}
              recordProgressLabel={t('today.recordsRemainingTwo')}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={t('today.weightUnit')}
            />
          </>
        )}
      </ScrollView>
    </AppTabScene>
  );
}
