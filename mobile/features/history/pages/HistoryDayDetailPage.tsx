import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDeleteHistoryDay } from '@/features/history/hooks/useDeleteHistoryDay';
import { useHistoryDayDetail } from '@/features/history/hooks/useHistoryDayDetail';
import { HistoryDeleteDialog } from '@/features/history/ui/HistoryDeleteDialog';
import { HistoryWeightLogCard } from '@/features/history/ui/HistoryWeightLogCard';
import { formatHistoryDetailTitle } from '@/features/history/utils/historyDates';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import { routes } from '@/shared/constants/routes';
import { APP_LOCALES } from '@/shared/constants/translations';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useBackNavigation } from '@/shared/hooks/useBackNavigation';
import { useDeviceTimeZone } from '@/shared/hooks/useDeviceTimeZone';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { createWeightDayViewModel } from '@/shared/utils/createWeightDayViewModel';
import { getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { styles } from './HistoryDayDetailPage.styles';

type HistoryDayDetailPageProps = {
  dateKey: string;
};

export default function HistoryDayDetailPage({ dateKey }: HistoryDayDetailPageProps) {
  const router = useRouter();
  const timeZone = useDeviceTimeZone();
  const historyQuery = useHistoryDayDetail(dateKey);
  const settingsQuery = useAppSettingsQuery();
  const { fonts, locale, t } = useAppTranslation(settingsQuery.data?.languagePreference);
  const navigateBack = useBackNavigation(routes.history);
  const { confirmDelete, dialogMode, dismissDialog, isDeleting, requestDelete } =
    useDeleteHistoryDay({
      dateKey,
      onDeleted: navigateBack,
    });
  const isDeleteError = dialogMode === 'error';

  if (historyQuery.error || settingsQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={() => {
          historyQuery.reload();
          settingsQuery.reload();
        }}
        variant="screen"
      />
    );
  }

  if ((historyQuery.isLoading && !historyQuery.record) || !settingsQuery.data) {
    return (
      <AppDataLoadingView
        languagePreference={settingsQuery.data?.languagePreference}
        variant="screen"
      />
    );
  }

  if (!historyQuery.record) {
    return <Redirect href={routes.history} />;
  }

  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, locale);
  const {
    morning: morningRecord,
    evening: eveningRecord,
    overnight,
    sameDay,
  } = createWeightDayViewModel(
    { ...historyQuery.record, previousEveningRecord: historyQuery.previousEveningRecord },
    { locale, t, timeZone, weightUnit },
  );

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('historyDetail.back')}
        fonts={fonts}
        onBackPress={navigateBack}
        testID="history-detail.back"
        title={formatHistoryDetailTitle(dateKey, locale)}
        variant="leading"
      />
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
        <WeightComparisonSummary
          allowNoteWrap
          fonts={fonts}
          locale={locale}
          note={t('today.overnightNote')}
          noteWeight={locale === APP_LOCALES.CHINESE ? 'medium' : 'regular'}
          overnightFormula={t('today.overnightFormula')}
          overnightLabel={t('today.overnightChange')}
          overnightTone={overnight.tone}
          overnightValue={overnight.value}
          sameDayFormula={t('today.sameDayFormula')}
          sameDayLabel={t('today.sameDayDifference')}
          sameDayTone={sameDay.tone}
          sameDayValue={sameDay.value}
        />

        {morningRecord ? (
          <HistoryWeightLogCard
            estimatedBmiText={morningRecord.estimatedBmiText}
            heightAtEntryText={morningRecord.heightAtEntryText}
            fonts={fonts}
            period="morning"
            status={t('historyDetail.recorded')}
            timeLabel={morningRecord.timeLabel}
            title={t('today.morningWeight')}
            weight={morningRecord.weightKilograms}
            weightUnit={weightUnit}
          />
        ) : null}
        {eveningRecord ? (
          <HistoryWeightLogCard
            estimatedBmiText={eveningRecord.estimatedBmiText}
            heightAtEntryText={eveningRecord.heightAtEntryText}
            fonts={fonts}
            helper={t('historyDetail.eveningHelper')}
            period="evening"
            status={t('historyDetail.recorded')}
            timeLabel={eveningRecord.timeLabel}
            title={t('today.eveningWeight')}
            weight={eveningRecord.weightKilograms}
            weightUnit={weightUnit}
          />
        ) : null}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(routes.historyMorningWeight(dateKey))}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
            testID={`history-detail.morning-weight.${morningRecord ? 'edit' : 'add'}`}
          >
            <ScriptAwareText fonts={fonts} style={styles.actionLabel} weight="medium">
              {t(morningRecord ? 'historyDetail.editMorning' : 'historyDetail.recordMorning')}
            </ScriptAwareText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(routes.historyEveningWeight(dateKey))}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
            testID={`history-detail.evening-weight.${eveningRecord ? 'edit' : 'add'}`}
          >
            <ScriptAwareText fonts={fonts} style={styles.actionLabel} weight="medium">
              {t(eveningRecord ? 'historyDetail.editEvening' : 'historyDetail.recordEvening')}
            </ScriptAwareText>
          </Pressable>
        </View>

        <Pressable
          accessibilityLabel={t('historyDetail.deleteRecord')}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDeleting }}
          disabled={isDeleting}
          onPress={requestDelete}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deletePressed,
            isDeleting && styles.deleteDisabled,
          ]}
          testID="history-detail.delete-day"
        >
          <ScriptAwareText fonts={fonts} style={styles.deleteLabel}>
            {t(isDeleting ? 'historyDetail.deletingRecord' : 'historyDetail.deleteRecord')}
          </ScriptAwareText>
        </Pressable>
      </ScrollView>
      <HistoryDeleteDialog
        body={t(
          isDeleteError ? 'historyDetail.deleteErrorBody' : 'historyDetail.deleteConfirmationBody',
        )}
        cancelLabel={t('historyDetail.deleteCancel')}
        confirmLabel={t(
          isDeleteError
            ? 'historyDetail.deleteErrorDismiss'
            : isDeleting
              ? 'historyDetail.deletingRecord'
              : 'historyDetail.deleteConfirm',
        )}
        fonts={fonts}
        isDeleting={isDeleting}
        mode={dialogMode}
        onConfirm={isDeleteError ? dismissDialog : () => void confirmDelete()}
        onDismiss={dismissDialog}
        title={t(
          isDeleteError
            ? 'historyDetail.deleteErrorTitle'
            : 'historyDetail.deleteConfirmationTitle',
        )}
      />
    </SafeAreaView>
  );
}
