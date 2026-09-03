import { ScrollView } from 'react-native';

import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { useTodaySnapshotQuery } from '@/features/today/hooks/useTodaySnapshotQuery';
import { TodayCompletedOverview } from '@/features/today/ui/TodayCompletedOverview';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { TodayPartialCompletedOverview } from '@/features/today/ui/TodayPartialCompletedOverview';
import { createTodayGoalViewModel } from '@/features/today/utils/createTodayGoalViewModel';
import { formatTodayCompletionDate } from '@/features/today/utils/formatTodayCompletionDate';
import { formatTodayDate } from '@/features/today/utils/formatTodayDate';
import { APP_LOCALES } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { createWeightDayViewModel } from '@/shared/utils/createWeightDayViewModel';
import { getEffectiveWeightUnit, getWeightUnitSymbol } from '@/shared/utils/weightUnits';

import { styles } from './TodayPage.styles';

export default function TodayPage() {
  const {
    currentDate,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    recordingDateKey,
    timeZone,
  } = useTodayPage();
  const todayQuery = useTodaySnapshotQuery(recordingDateKey);
  const { fonts, locale, t } = useAppTranslation(todayQuery.data?.settings.languagePreference);
  const dateLabel = formatTodayDate(currentDate, locale, timeZone);

  if (todayQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={todayQuery.data?.settings.languagePreference}
        onRetry={todayQuery.reload}
        variant="tab"
      />
    );
  }

  if (!todayQuery.data || todayQuery.data.dayRecords.dateKey !== recordingDateKey) {
    return (
      <AppDataLoadingView
        languagePreference={todayQuery.data?.settings.languagePreference}
        variant="tab"
      />
    );
  }

  const { previousEveningRecord } = todayQuery.data;
  const { targetWeight } = todayQuery.data.settings;
  const weightUnit = getEffectiveWeightUnit(todayQuery.data.settings.weightUnit, locale);
  const weightUnitSymbol = getWeightUnitSymbol(weightUnit);
  const { goalProgressPercent, goalProgressValue, goalStatusText, goalWeightValue } =
    createTodayGoalViewModel(todayQuery.data, weightUnit, t);
  const {
    morning: activeMorningRecord,
    evening: activeEveningRecord,
    overnight,
    sameDay,
  } = createWeightDayViewModel(
    { ...todayQuery.data.dayRecords, previousEveningRecord },
    { locale, t, timeZone, weightUnit },
  );

  if (activeMorningRecord && activeEveningRecord) {
    const completionDateLabel = formatTodayCompletionDate(
      currentDate,
      locale,
      t('today.completionStatus'),
      timeZone,
    );

    return (
      <AppTabScene>
        <ScrollView
          alwaysBounceVertical={false}
          bounces={false}
          contentContainerStyle={styles.completedContent}
          contentInsetAdjustmentBehavior="never"
          directionalLockEnabled
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
        >
          <TodayCompletedOverview
            bmiUnavailableLabel={t('estimatedBmi.unavailableValue')}
            comparisonNote={t('today.overnightNote')}
            comparisonNoteWeight={locale === APP_LOCALES.CHINESE ? 'medium' : 'regular'}
            dateLabel={completionDateLabel}
            editLabel={t('today.editRecord')}
            estimatedBmiLabel={t('estimatedBmi.label')}
            eveningRecord={{
              estimatedBmi: activeEveningRecord.estimatedBmi,
              periodLabel: t('weightEntry.eveningPeriod'),
              timeLabel: activeEveningRecord.timeLabel,
              weightValue: activeEveningRecord.weightValue,
            }}
            eveningWeightKilograms={activeEveningRecord.weightKilograms}
            fonts={fonts}
            locale={locale}
            goalLabel={t('today.goalChipLabel')}
            goalValue={goalWeightValue}
            headline={t('today.recordsComplete')}
            morningRecord={{
              estimatedBmi: activeMorningRecord.estimatedBmi,
              periodLabel: t('weightEntry.morningPeriod'),
              timeLabel: activeMorningRecord.timeLabel,
              weightValue: activeMorningRecord.weightValue,
            }}
            morningWeightKilograms={activeMorningRecord.weightKilograms}
            overnightFormula={t('today.overnightFormula')}
            overnightLabel={t('today.overnightChange')}
            overnightTone={overnight.tone}
            overnightValue={overnight.value}
            onEveningRecordPress={handleEveningWeightPress}
            onGoalPress={handleGoalWeightPress}
            onMorningRecordPress={handleMorningWeightPress}
            previousEveningWeightKilograms={previousEveningRecord?.weight ?? null}
            rhythmCompleteDescription={t('today.rhythmCompleteDescription')}
            rhythmEveningLabel={t('today.rhythmEvening')}
            rhythmMissingDescription={t('today.rhythmMissingDescription')}
            rhythmMissingValueLabel={t('today.rhythmMissingValue')}
            rhythmMorningLabel={t('today.rhythmMorning')}
            rhythmPreviousEveningLabel={t('today.rhythmPreviousEvening')}
            rhythmTitle={t('today.rhythmTitle')}
            sameDayFormula={t('today.sameDayFormula')}
            sameDayLabel={t('today.sameDayDifference')}
            sameDayTone={sameDay.tone}
            sameDayValue={sameDay.value}
            weightLabel={t('today.recordWeightLabel')}
            weightUnit={weightUnit}
            weightUnitSymbol={weightUnitSymbol}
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
              estimatedBmiText={activeMorningRecord.estimatedBmiText}
              comparisonLabel={t('today.comparisonToYesterday')}
              comparisonTone={overnight.tone}
              comparisonValue={overnight.value}
              completedPeriod="morning"
              completedSummaryLabel={t('today.todayMorningWeight')}
              completedTimeLabel={activeMorningRecord.timeLabel}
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
              weight={activeMorningRecord.weightValue}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={weightUnitSymbol}
            />
          ) : activeEveningRecord ? (
            <TodayPartialCompletedOverview
              estimatedBmiText={activeEveningRecord.estimatedBmiText}
              completedPeriod="evening"
              completedSummaryLabel={t('today.todayEveningWeight')}
              completedTimeLabel={activeEveningRecord.timeLabel}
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
              weight={activeEveningRecord.weightValue}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={weightUnitSymbol}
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
              goalProgressPercent={goalProgressPercent}
              goalProgressValue={goalProgressValue}
              goalStatusText={goalStatusText}
              morningRecommendation={t('today.morningRecommendation')}
              morningWeightLabel={t('today.morningWeight')}
              onEveningWeightPress={handleEveningWeightPress}
              onGoalPress={targetWeight === null ? handleGoalWeightPress : undefined}
              onMorningWeightPress={handleMorningWeightPress}
              recordProgressLabel={t('today.recordsRemainingTwo')}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={weightUnitSymbol}
            />
          </>
        )}
      </ScrollView>
    </AppTabScene>
  );
}
