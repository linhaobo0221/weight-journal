import { Redirect, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WeightPairCard } from '@/features/records';
import { appRoutes } from '@/shared/constants/routes';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { AppText } from '@/shared/ui/AppText';
import { DataLoadingCard } from '@/shared/ui/DataLoadingCard';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { isLocalDateKey, localDateKey } from '@/shared/utils/localDate';
import { useHistoryDayController } from '../hooks/useHistoryDayController';
import { historyDateParts } from '../model/historyPresentation';
import { DeleteDayDialog } from '../ui/DeleteDayDialog';
import { HistoryDayMetrics } from '../ui/HistoryDayMetrics';
import { HistoryHeader } from '../ui/HistoryHeader';
import { contentEndSpace, styles } from './HistoryDayPage.styles';

function HistoryDayScreen({ date }: { date: string }) {
  const controller = useHistoryDayController(date);

  const { active, language, copy, presentation } = controller;

  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(20, 8);

  if (!controller.ready) {
    return null;
  }

  const labels = presentation ?? historyDateParts(date, language);

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID="history-day-detail">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={contentEndSpace(endSpace)}
        onLayout={onViewportLayout}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
        accessibilityElementsHidden={!controller.dialogGone}
        importantForAccessibility={!controller.dialogGone ? 'no-hide-descendants' : 'auto'}
      >
        <View style={styles.content} onLayout={onBodyLayout}>
          <Pressable
            onPress={controller.back}
            disabled={controller.busy || !controller.dialogGone}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={copy.history.back}
            accessibilityState={{ disabled: controller.busy || !controller.dialogGone }}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            testID="history-detail-back"
          >
            <AppText language={language} weight="medium" style={styles.backLabel}>
              {copy.history.back}
            </AppText>
          </Pressable>

          <View style={styles.header}>
            <HistoryHeader language={language} title={labels.title} subtitle={labels.subtitle} />
          </View>

          <View style={styles.body}>
            {controller.loading && !presentation && !controller.error && (
              <DataLoadingCard
                language={language}
                title={copy.common.loadingRecordsTitle}
                caption={copy.common.loadingRecordsCaption}
                testID="history-day-loading"
              />
            )}

            <InlineErrorNotice
              language={language}
              active={active}
              message={controller.error ? copy.entry.loadError : null}
              retry={{
                label: copy.common.retry,
                onPress: controller.retry,
                disabled: controller.loading || !active,
              }}
              testID="history-day-load-error"
            />

            {presentation && (
              <>
                <WeightPairCard
                  language={language}
                  unit={presentation.unit}
                  periods={presentation.periods}
                  disabled={!controller.enabled}
                  onRecord={controller.edit}
                  testID="history"
                />

                <HistoryDayMetrics
                  language={language}
                  dailyLabel={copy.history.detailDailyDifference}
                  daily={presentation.dailyDifference}
                  overnightLabel={copy.history.detailOvernightChange}
                  overnight={presentation.overnightChange}
                />

                {!presentation.empty && (
                  <Pressable
                    onPress={controller.openDelete}
                    disabled={!controller.enabled}
                    accessibilityRole="button"
                    accessibilityLabel={copy.history.deleteDay}
                    accessibilityState={{ disabled: !controller.enabled }}
                    style={({ pressed }) => [
                      styles.delete,
                      pressed && styles.pressed,
                      !controller.enabled && styles.disabled,
                    ]}
                    testID="history-delete-day"
                  >
                    <AppText language={language} weight="medium" style={styles.deleteLabel}>
                      {copy.history.deleteDay}
                    </AppText>
                  </Pressable>
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <DeleteDayDialog
        open={controller.dialogOpen}
        active={active}
        busy={controller.busy}
        canDelete={controller.canDelete}
        language={language}
        copy={copy.history}
        date={date.slice(5).replace('-', ' / ')}
        error={controller.deleteError}
        onConfirm={controller.confirmDelete}
        onCancel={controller.closeDelete}
        onClosed={controller.onDialogClosed}
      />
    </SafeAreaView>
  );
}

export default function HistoryDayPage() {
  const { date } = useLocalSearchParams<{ date?: string | string[] }>();

  if (typeof date !== 'string' || !isLocalDateKey(date) || date > localDateKey(new Date())) {
    return <Redirect href={appRoutes.history} />;
  }

  return <HistoryDayScreen key={date} date={date} />;
}
