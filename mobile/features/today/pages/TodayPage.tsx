import { ScrollView } from 'react-native';

import { useTodayRecord } from '@/features/today/context/TodayRecordContext';
import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { TodayCompletedOverview } from '@/features/today/ui/TodayCompletedOverview';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { TodayMorningCompletedOverview } from '@/features/today/ui/TodayMorningCompletedOverview';
import { formatTodayCompletionDate } from '@/features/today/utils/formatTodayCompletionDate';
import { formatWeightDifference } from '@/features/today/utils/formatWeightDifference';
import { formatWeightRecordLabel } from '@/features/today/utils/formatWeightRecordLabel';
import { isSameCalendarDay } from '@/features/today/utils/isSameCalendarDay';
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
  const activeMorningRecord =
    morningRecord && isSameCalendarDay(morningRecord.recordedAt, currentDate, timeZone)
      ? morningRecord
      : null;
  const activeEveningRecord =
    eveningRecord && isSameCalendarDay(eveningRecord.recordedAt, currentDate, timeZone)
      ? eveningRecord
      : null;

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
            goalValue={goalWeightValue}
            headline={t('today.morningSavedHeadline')}
            morningSummaryLabel={t('today.todayMorningWeight')}
            morningTimeLabel={formatDeviceTime(activeMorningRecord.recordedAt, locale, timeZone)}
            morningWeightLabel={t('today.morningWeight')}
            onEveningWeightPress={handleEveningWeightPress}
            onGoalPress={handleGoalWeightPress}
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
