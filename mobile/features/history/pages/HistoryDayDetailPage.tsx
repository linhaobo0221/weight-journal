import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useHistoryRecord } from '@/features/history/context/HistoryRecordContext';
import { HistoryWeightLogCard } from '@/features/history/ui/HistoryWeightLogCard';
import {
  formatHistoryDetailTitle,
  getPreviousHistoryDateKey,
} from '@/features/history/utils/historyDates';
import { WeightComparisonSummary } from '@/features/today/ui/WeightComparisonSummary';
import { formatWeightDifference } from '@/features/today/utils/formatWeightDifference';
import { routes } from '@/shared/constants/routes';
import { APP_LOCALES } from '@/shared/constants/translations';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { formatDeviceTime } from '@/shared/utils/formatDeviceTime';

import { styles } from './HistoryDayDetailPage.styles';

export default function HistoryDayDetailPage() {
  const router = useRouter();
  const { fonts, locale, t } = useAppTranslation();
  const { timeZone } = useCurrentDeviceTime();
  const { records, selectedRecord } = useHistoryRecord();

  if (!selectedRecord) {
    return <Redirect href={routes.history} />;
  }

  const { dateKey, eveningRecord, morningRecord } = selectedRecord;
  const previousDateKey = getPreviousHistoryDateKey(dateKey);
  const previousEveningRecord = records.find(
    (record) => record.dateKey === previousDateKey,
  )?.eveningRecord;
  const sameDayValue =
    morningRecord && eveningRecord
      ? formatWeightDifference(eveningRecord.weight, morningRecord.weight)
      : '—';
  const overnightValue =
    morningRecord && previousEveningRecord
      ? formatWeightDifference(morningRecord.weight, previousEveningRecord.weight)
      : '—';
  const navigateBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(routes.history);
  };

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
          overnightValue={overnightValue}
          sameDayFormula={t('today.sameDayFormula')}
          sameDayLabel={t('today.sameDayDifference')}
          sameDayValue={sameDayValue}
        />

        {morningRecord ? (
          <HistoryWeightLogCard
            fonts={fonts}
            helper={t('historyDetail.morningHelper')}
            period="morning"
            status={t('historyDetail.recorded')}
            timeLabel={formatDeviceTime(morningRecord.recordedAt, locale, timeZone)}
            title={t('today.morningWeight')}
            weight={morningRecord.weight}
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
          />
        ) : null}

        <View style={styles.noteCard}>
          <ScriptAwareText fonts={fonts} style={styles.noteTitle} weight="medium">
            {t('historyDetail.noteTitle')}
          </ScriptAwareText>
          <ScriptAwareText fonts={fonts} style={styles.noteBody}>
            {t('historyDetail.noteBody')}
          </ScriptAwareText>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(routes.historyMorningWeight)}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
            testID={`history-detail.morning-weight.${morningRecord ? 'edit' : 'add'}`}
          >
            <ScriptAwareText fonts={fonts} style={styles.actionLabel} weight="medium">
              {t(morningRecord ? 'historyDetail.editMorning' : 'historyDetail.recordMorning')}
            </ScriptAwareText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(routes.historyEveningWeight)}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
            testID={`history-detail.evening-weight.${eveningRecord ? 'edit' : 'add'}`}
          >
            <ScriptAwareText fonts={fonts} style={styles.actionLabel} weight="medium">
              {t(eveningRecord ? 'historyDetail.editEvening' : 'historyDetail.recordEvening')}
            </ScriptAwareText>
          </Pressable>
        </View>

        <ScriptAwareText fonts={fonts} style={styles.deleteLabel}>
          {t('historyDetail.deleteRecord')}
        </ScriptAwareText>
      </ScrollView>
    </SafeAreaView>
  );
}
