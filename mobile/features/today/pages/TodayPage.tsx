import { ScrollView } from 'react-native';

import { useTodayPage } from '@/features/today/hooks/useTodayPage';
import { useTodaySnapshotQuery } from '@/features/today/hooks/useTodaySnapshotQuery';
import { TodayCompletedOverview } from '@/features/today/ui/TodayCompletedOverview';
import { TodayHeader } from '@/features/today/ui/TodayHeader';
import { TodayLogOverview } from '@/features/today/ui/TodayLogOverview';
import { TodayPartialCompletedOverview } from '@/features/today/ui/TodayPartialCompletedOverview';
import { formatTodayCompletionDate } from '@/features/today/utils/formatTodayCompletionDate';
import { formatWeightRecordLabel } from '@/features/today/utils/formatWeightRecordLabel';
import { APP_LOCALES } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { calculateGoalWeightProgress } from '@/shared/utils/calculateGoalWeightProgress';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';
import { formatWeightDifference } from '@/shared/utils/formatWeightDifference';
import { getWeightDifferenceTone } from '@/shared/utils/weightDeltaTone';
import {
  formatWeightValue,
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './TodayPage.styles';

export default function TodayPage() {
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation();
  const {
    currentDate,
    dateLabel,
    greetingKey,
    handleEveningWeightPress,
    handleGoalWeightPress,
    handleMorningWeightPress,
    recordingDateKey,
    timeZone,
  } = useTodayPage(locale);
  const todayQuery = useTodaySnapshotQuery(recordingDateKey);

  if (todayQuery.error) {
    return <AppDataErrorView onRetry={todayQuery.reload} variant="tab" />;
  }

  if (!todayQuery.data || todayQuery.data.dayRecords.dateKey !== recordingDateKey) {
    return <AppDataLoadingView variant="tab" />;
  }

  const { eveningRecord, morningRecord } = todayQuery.data.dayRecords;
  const { previousEveningRecord } = todayQuery.data;
  const { targetWeight } = todayQuery.data.settings;
  const weightUnit = getEffectiveWeightUnit(
    todayQuery.data.settings.weightUnit,
    systemLanguageCode,
  );
  const weightUnitSymbol = getWeightUnitSymbol(weightUnit);
  const goalWeightValue =
    targetWeight === null
      ? t('targetWeight.unset')
      : formatWeightWithUnit(targetWeight, weightUnit);
  const goalProgress = calculateGoalWeightProgress({
    currentWeight: todayQuery.data.latestWeightRecord?.weight ?? null,
    startWeight: todayQuery.data.firstWeightRecord?.weight ?? null,
    targetWeight,
  });
  const goalProgressValue =
    goalProgress.progressPercent === null
      ? t('today.goalProgressUnavailable')
      : `${goalProgress.progressPercent}%`;
  const goalStatusText =
    targetWeight === null
      ? t('today.setGoalWeight')
      : goalProgress.remainingKilograms === null
        ? t('today.goalProgressWaitingForRecord')
        : goalProgress.isReached
          ? t('today.goalReached')
          : `${t('today.goalRemainingLabel')}${formatWeightWithUnit(
              goalProgress.remainingKilograms,
              weightUnit,
            )}`;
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
            eveningWeight={formatWeightWithUnit(activeEveningRecord.weight, weightUnit)}
            eveningWeightKilograms={activeEveningRecord.weight}
            fonts={fonts}
            goalLabel={t('today.goalChipLabel')}
            goalValue={goalWeightValue}
            headline={t('today.recordsComplete')}
            morningRecordLabel={formatWeightRecordLabel(
              t('today.morningWeight'),
              morningTimeLabel,
              locale,
            )}
            morningWeight={formatWeightWithUnit(activeMorningRecord.weight, weightUnit)}
            morningWeightKilograms={activeMorningRecord.weight}
            overnightFormula={t('today.overnightFormula')}
            overnightLabel={t('today.overnightChange')}
            overnightTone={getWeightDifferenceTone(
              activeMorningRecord.weight,
              previousEveningRecord?.weight ?? null,
            )}
            overnightValue={
              previousEveningRecord
                ? formatWeightDifference(
                    activeMorningRecord.weight,
                    previousEveningRecord.weight,
                    weightUnit,
                  )
                : '—'
            }
            onEveningRecordPress={handleEveningWeightPress}
            onGoalPress={handleGoalWeightPress}
            onMorningRecordPress={handleMorningWeightPress}
            previousEveningWeightKilograms={previousEveningRecord?.weight ?? null}
            progressLabel={t('today.recordsComplete')}
            rhythmCompleteDescription={t('today.rhythmCompleteDescription')}
            rhythmEveningLabel={t('today.rhythmEvening')}
            rhythmMissingDescription={t('today.rhythmMissingDescription')}
            rhythmMissingValueLabel={t('today.rhythmMissingValue')}
            rhythmMorningLabel={t('today.rhythmMorning')}
            rhythmPreviousEveningLabel={t('today.rhythmPreviousEvening')}
            rhythmTitle={t('today.rhythmTitle')}
            sameDayFormula={t('today.sameDayFormula')}
            sameDayLabel={t('today.sameDayDifference')}
            sameDayTone={getWeightDifferenceTone(
              activeEveningRecord.weight,
              activeMorningRecord.weight,
            )}
            sameDayValue={formatWeightDifference(
              activeEveningRecord.weight,
              activeMorningRecord.weight,
              weightUnit,
            )}
            weightUnit={weightUnit}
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
              comparisonTone={getWeightDifferenceTone(
                activeMorningRecord.weight,
                previousEveningRecord?.weight ?? null,
              )}
              comparisonValue={
                previousEveningRecord
                  ? formatWeightDifference(
                      activeMorningRecord.weight,
                      previousEveningRecord.weight,
                      weightUnit,
                    )
                  : '—'
              }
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
              weight={formatWeightValue(activeMorningRecord.weight, weightUnit)}
              weightPlaceholder={t('today.weightPlaceholder')}
              weightUnit={weightUnitSymbol}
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
              weight={formatWeightValue(activeEveningRecord.weight, weightUnit)}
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
              goalProgressPercent={goalProgress.progressPercent}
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
