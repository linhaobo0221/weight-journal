import { Redirect, useRouter } from 'expo-router';
import { useCallback } from 'react';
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
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';
import { formatWeightDifference } from '@/shared/utils/formatWeightDifference';
import { getWeightDifferenceTone } from '@/shared/utils/weightDeltaTone';
import { formatEmbeddedKilogramText, getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { styles } from './HistoryDayDetailPage.styles';

type HistoryDayDetailPageProps = {
  dateKey: string;
};

export default function HistoryDayDetailPage({ dateKey }: HistoryDayDetailPageProps) {
  const router = useRouter();
  const { fonts, locale, systemLanguageCode, t } = useAppTranslation();
  const { timeZone } = useCurrentDeviceTime();
  const historyQuery = useHistoryDayDetail(dateKey);
  const settingsQuery = useAppSettingsQuery();
  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.history);
  }, [router]);
  const { confirmDelete, dialogMode, dismissDialog, isDeleting, requestDelete } =
    useDeleteHistoryDay({
      dateKey,
      onDeleted: navigateBack,
    });
  const isDeleteError = dialogMode === 'error';

  if (historyQuery.error || settingsQuery.error) {
    return (
      <AppDataErrorView
        onRetry={() => {
          historyQuery.reload();
          settingsQuery.reload();
        }}
        variant="screen"
      />
    );
  }

  if ((historyQuery.isLoading && !historyQuery.record) || !settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  if (!historyQuery.record) {
    return <Redirect href={routes.history} />;
  }

  const { eveningRecord, morningRecord } = historyQuery.record;
  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, systemLanguageCode);
  const sameDayValue =
    morningRecord && eveningRecord
      ? formatWeightDifference(eveningRecord.weight, morningRecord.weight, weightUnit)
      : '—';
  const overnightValue =
    morningRecord && historyQuery.previousEveningRecord
      ? formatWeightDifference(
          morningRecord.weight,
          historyQuery.previousEveningRecord.weight,
          weightUnit,
        )
      : '—';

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
          note={t('today.overnightNote')}
          noteWeight={locale === APP_LOCALES.CHINESE ? 'medium' : 'regular'}
          overnightFormula={t('today.overnightFormula')}
          overnightLabel={t('today.overnightChange')}
          overnightTone={getWeightDifferenceTone(
            morningRecord?.weight ?? null,
            historyQuery.previousEveningRecord?.weight ?? null,
          )}
          overnightValue={overnightValue}
          sameDayFormula={t('today.sameDayFormula')}
          sameDayLabel={t('today.sameDayDifference')}
          sameDayTone={getWeightDifferenceTone(
            eveningRecord?.weight ?? null,
            morningRecord?.weight ?? null,
          )}
          sameDayValue={sameDayValue}
        />

        {morningRecord ? (
          <HistoryWeightLogCard
            fonts={fonts}
            helper={formatEmbeddedKilogramText(t('historyDetail.morningHelper'), weightUnit)}
            period="morning"
            status={t('historyDetail.recorded')}
            timeLabel={formatDeviceTime(morningRecord.recordedAt, locale, timeZone)}
            title={t('today.morningWeight')}
            weight={morningRecord.weight}
            weightUnit={weightUnit}
          />
        ) : null}
        {eveningRecord ? (
          <HistoryWeightLogCard
            fonts={fonts}
            helper={t('historyDetail.eveningHelper')}
            period="evening"
            status={t('historyDetail.recorded')}
            timeLabel={formatDeviceTime(eveningRecord.recordedAt, locale, timeZone)}
            title={t('today.eveningWeight')}
            weight={eveningRecord.weight}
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
