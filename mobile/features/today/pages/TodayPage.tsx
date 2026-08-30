import { ScrollView } from 'react-native';

import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { TodayCompletedOverview } from '@/features/today/ui/TodayCompletedOverview';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { TodayPartialCompletedOverview } from '@/features/today/ui/TodayPartialCompletedOverview';
import { formatTodayCompletionDate } from '@/features/today/utils/formatTodayCompletionDate';
import { formatWeightDifference } from '@/features/today/utils/formatWeightDifference';
import { formatWeightRecordLabel } from '@/features/today/utils/formatWeightRecordLabel';
import { APP_LOCALES } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';

import { styles } from './TodayPage.styles';

const FIGMA_PROTOTYPE_OVERNIGHT_VALUE = '−0.6 kg';

export default function TodayPage() {
  const { fonts, locale, t } = useAppTranslation();
  const { eveningRecord, morningRecord } = useTodayRecord();
  const {
    currentDate,
    dateLabel,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    handleTomorrowRecommendationPress,
    targetWeight,
    timeZone,
  } = useTodayPage(locale);
  const goalWeightValue = `${targetWeight} ${t('targetWeight.unit')}`;
  const activeMorningRecord = morningRecord;
  const activeEveningRecord = eveningRecord;

  if (activeMorningRecord && activeEveningRecord) {
    const completionDateLabel = formatTodayCompletionDate(
      currentDate,
      locale,
      t('today.completionStatus'),
      timeZone,
    );
    const morningTimeLabel = formatDeviceTime(activeMorningRecord.recordedAt, locale, timeZone);
    const eveningTimeLabel = formatDeviceTime(activeEveningRecord.recordedAt, locale, timeZone);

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
          <TodayCompletedOverview
            comparisonNote={t('today.overnightNote')}
            comparisonNoteWeight={locale === APP_LOCALES.CHINESE ? 'medium' : 'regular'}
            dateLabel={completionDateLabel}
            editLabel={t('today.editRecord')}
            eveningRecordLabel={formatWeightRecordLabel(
              t('today.eveningWeight'),
              eveningTimeLabel,
              locale,
            )}
            eveningWeight={activeEveningRecord.weight}
            fonts={fonts}
            goalLabel={t('today.goalChipLabel')}
            goalValue={goalWeightValue}
            headline={t('today.recordsComplete')}
            morningRecordLabel={formatWeightRecordLabel(
              t('today.morningWeight'),
              morningTimeLabel,
              locale,
            )}
            morningWeight={activeMorningRecord.weight}
            overnightFormula={t('today.overnightFormula')}
            overnightLabel={t('today.overnightChange')}
            overnightValue={FIGMA_PROTOTYPE_OVERNIGHT_VALUE}
            onEveningRecordPress={handleEveningWeightPress}
            onGoalPress={handleGoalWeightPress}
            onMorningRecordPress={handleMorningWeightPress}
            onTomorrowRecommendationPress={handleTomorrowRecommendationPress}
            progressLabel={t('today.recordsComplete')}
            sameDayFormula={t('today.sameDayFormula')}
            sameDayLabel={t('today.sameDayDifference')}
            sameDayValue={formatWeightDifference(
              activeEveningRecord.weight,
              activeMorningRecord.weight,
            )}
            tomorrowAction={t('today.tomorrowFoodAction')}
            tomorrowCaption={t('today.tomorrowFoodCaption')}
            tomorrowTitle={t('today.tomorrowFoodTitle')}
          />
        </ScrollView>
      </AppTabScene>
    );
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
        {activeMorningRecord || activeEveningRecord ? (
          activeMorningRecord ? (
            <TodayPartialCompletedOverview
              comparisonLabel={t('today.comparisonToYesterday')}
              comparisonValue={t('today.comparisonToYesterdayValue')}
              completedPeriod="morning"
              completedSummaryLabel={t('today.todayMorningWeight')}
              completedTimeLabel={formatDeviceTime(
                activeMorningRecord.recordedAt,
                locale,
                timeZone,
              )}
              completedWeightLabel={t('today.morningWeight')}
              dateLabel={dateLabel}
              editLabel={t('today.morningRecordEditable')}
              fonts={fonts}
              goalLabel={t('today.goalChipLabel')}
              goalValue={goalWeightValue}
              headline={t('today.morningSavedHeadline')}
              onCompletedEditPress={handleMorningWeightPress}
              onGoalPress={handleGoalWeightPress}
              onPendingWeightPress={handleEveningWeightPress}
              pendingActionLabel={t('today.enterEveningWeight')}
              pendingHint={t('today.eveningCompletionHint')}
              pendingPeriod="evening"
              pendingTimeRange={t('today.eveningTimeRange')}
              pendingWeightLabel={t('today.eveningWeight')}
              progressLabel={t('today.recordsRemainingOne')}
              todayLabel={t('today.todayLabel')}
              weight={activeMorningRecord.weight}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={t('today.weightUnit')}
            />
          ) : activeEveningRecord ? (
            <TodayPartialCompletedOverview
              completedPeriod="evening"
              completedSummaryLabel={t('today.todayEveningWeight')}
              completedTimeLabel={formatDeviceTime(
                activeEveningRecord.recordedAt,
                locale,
                timeZone,
              )}
              completedWeightLabel={t('today.eveningWeight')}
              dateLabel={dateLabel}
              editLabel={t('today.eveningRecordEditable')}
              fonts={fonts}
              goalLabel={t('today.goalChipLabel')}
              goalValue={goalWeightValue}
              headline={t('today.eveningSavedHeadline')}
              onCompletedEditPress={handleEveningWeightPress}
              onGoalPress={handleGoalWeightPress}
              onPendingWeightPress={handleMorningWeightPress}
              pendingActionLabel={t('today.enterMorningWeight')}
              pendingHint={t('today.morningCompletionHint')}
              pendingPeriod="morning"
              pendingTimeRange={t('today.morningTimeRange')}
              pendingWeightLabel={t('today.morningWeight')}
              progressLabel={t('today.recordsRemainingOne')}
              todayLabel={t('today.todayLabel')}
              weight={activeEveningRecord.weight}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={t('today.weightUnit')}
            />
          ) : null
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
