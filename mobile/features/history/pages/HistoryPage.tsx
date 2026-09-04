import { useRouter } from 'expo-router';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, View } from 'react-native';
import { useHistoryMonthRecords } from '@/features/history/hooks/useHistoryMonthRecords';
import { useHistoryViewSwipe } from '@/features/history/hooks/useHistoryViewSwipe';
import type { HistoryDayRecord } from '@/features/history/types';
import { HistoryCalendar } from '@/features/history/ui/HistoryCalendar';
import { HistoryMonthHeader } from '@/features/history/ui/HistoryMonthHeader';
import { HistoryMonthTableHeader } from '@/features/history/ui/HistoryMonthTableHeader';
import { HistoryRecordRow } from '@/features/history/ui/HistoryRecordRow';
import { type HistoryView, HistoryViewControl } from '@/features/history/ui/HistoryViewControl';
import {
  type CalendarMonth,
  createHistoryDateKey,
  formatHistoryMonth,
  getCalendarMonthDateKeysAscending,
  getHistoryDateParts,
  isDateKeyInCalendarMonth,
  shiftCalendarMonth,
} from '@/features/history/utils/historyDates';
import { routes } from '@/shared/constants/routes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { AppScrollView } from '@/shared/ui/AppScrollView';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';
import { getEffectiveWeightUnit } from '@/shared/utils/weightUnits';

import { styles } from './HistoryPage.styles';

type HistoryPageHeaderProps = {
  calendarLabel: string;
  fonts: LocalizedFontFamilies;
  listLabel: string;
  onViewChange: (view: HistoryView) => void;
  title: string;
  view: HistoryView;
};

function HistoryPageHeader({
  calendarLabel,
  fonts,
  listLabel,
  onViewChange,
  title,
  view,
}: HistoryPageHeaderProps) {
  return (
    <View style={styles.headerArea}>
      <View style={styles.titleRow}>
        <ScriptAwareText fonts={fonts} style={styles.title} weight="bold">
          {title}
        </ScriptAwareText>
      </View>
      <HistoryViewControl
        calendarLabel={calendarLabel}
        fonts={fonts}
        listLabel={listLabel}
        onChange={onViewChange}
        value={view}
      />
    </View>
  );
}

export default function HistoryPage() {
  const router = useRouter();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const {
    day: currentDay,
    month: currentMonth,
    year: currentYear,
  } = getHistoryDateParts(currentDate, timeZone);
  const [view, setView] = useState<HistoryView>('calendar');
  const [requestedMonth, setRequestedMonth] = useState<CalendarMonth>(() => ({
    month: currentMonth,
    year: currentYear,
  }));
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(() =>
    createHistoryDateKey({ day: currentDay, month: currentMonth, year: currentYear }),
  );
  const historyQuery = useHistoryMonthRecords(requestedMonth);
  const visibleMonth = historyQuery.visibleMonth;
  const settingsQuery = useAppSettingsQuery();
  const { fonts, locale, t } = useAppTranslation(settingsQuery.data?.languagePreference);

  useEffect(() => {
    setRequestedMonth({ month: currentMonth, year: currentYear });
    setSelectedDateKey(
      createHistoryDateKey({ day: currentDay, month: currentMonth, year: currentYear }),
    );
  }, [currentDay, currentMonth, currentYear]);

  const visibleRecords = useMemo(
    () =>
      historyQuery.records.filter((record) =>
        isDateKeyInCalendarMonth(record.dateKey, visibleMonth),
      ),
    [historyQuery.records, visibleMonth],
  );
  const monthListItems = useMemo(() => {
    const recordByDate = new Map(visibleRecords.map((record) => [record.dateKey, record]));

    return getCalendarMonthDateKeysAscending(visibleMonth).map((dateKey) => ({
      dateKey,
      record: recordByDate.get(dateKey) ?? null,
    }));
  }, [visibleMonth, visibleRecords]);
  const monthListRef = useRef<FlatList<(typeof monthListItems)[number]>>(null);
  const previousVisibleMonth = useRef(visibleMonth);

  useLayoutEffect(() => {
    if (
      previousVisibleMonth.current.month !== visibleMonth.month ||
      previousVisibleMonth.current.year !== visibleMonth.year
    ) {
      // Start a newly committed month at day 1 without remounting the list or page shell.
      monthListRef.current?.scrollToOffset({ animated: false, offset: 0 });
      previousVisibleMonth.current = visibleMonth;
    }
  }, [visibleMonth]);
  const activeSelectedDateKey =
    selectedDateKey && isDateKeyInCalendarMonth(selectedDateKey, visibleMonth)
      ? selectedDateKey
      : null;
  const activeSelectedRecord = activeSelectedDateKey
    ? (visibleRecords.find((record) => record.dateKey === activeSelectedDateKey) ?? null)
    : null;
  const monthLabel = formatHistoryMonth(visibleMonth, locale);
  const { handleViewChange, isSwitching, panHandlers, shouldSuppressPress, translateX } =
    useHistoryViewSwipe({
      onChange: setView,
      value: view,
    });

  const openRecord = (record: HistoryDayRecord) => {
    if (shouldSuppressPress()) {
      return;
    }

    router.push(routes.historyDay(record.dateKey));
  };
  const showPreviousMonth = () => setRequestedMonth((month) => shiftCalendarMonth(month, -1));
  const showNextMonth = () => setRequestedMonth((month) => shiftCalendarMonth(month, 1));

  const pageHeader = (
    <HistoryPageHeader
      calendarLabel={t('history.calendar')}
      fonts={fonts}
      listLabel={t('history.list')}
      onViewChange={handleViewChange}
      title={t('history.title')}
      view={view}
    />
  );

  if (historyQuery.error || settingsQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={() => {
          historyQuery.reload();
          settingsQuery.reload();
        }}
        variant="tab"
      />
    );
  }

  if (!historyQuery.hasLoadedSnapshot || !settingsQuery.data) {
    return (
      <AppDataLoadingView
        languagePreference={settingsQuery.data?.languagePreference}
        variant="tab"
      />
    );
  }

  const weightUnit = getEffectiveWeightUnit(settingsQuery.data.weightUnit, locale);

  if (view === 'list') {
    return (
      <AppTabScene>
        <View style={styles.gestureSurface}>
          {pageHeader}
          <Animated.View
            pointerEvents={isSwitching ? 'none' : 'auto'}
            style={[styles.transitionContent, { transform: [{ translateX }] }]}
            {...panHandlers}
          >
            <View style={styles.listBody}>
              <HistoryMonthHeader
                fonts={fonts}
                label={monthLabel}
                nextAccessibilityLabel={t('history.nextMonth')}
                onNext={showNextMonth}
                onPrevious={showPreviousMonth}
                previousAccessibilityLabel={t('history.previousMonth')}
              />
              <HistoryMonthTableHeader
                dateLabel={t('history.dateColumn')}
                differenceLabel={t('history.differenceColumn')}
                eveningLabel={t('history.eveningColumn')}
                fonts={fonts}
                morningLabel={t('history.morningColumn')}
              />
            </View>
            <FlatList
              bounces={false}
              contentContainerStyle={styles.listContent}
              data={monthListItems}
              directionalLockEnabled
              initialNumToRender={12}
              keyExtractor={(item) => item.dateKey}
              overScrollMode="never"
              ref={monthListRef}
              renderItem={({ index, item }) => {
                const record = item.record;

                return (
                  <View style={styles.listRowContainer}>
                    <HistoryRecordRow
                      accessibilityAction={t('history.openRecord')}
                      dateKey={item.dateKey}
                      differenceLabel={t('history.differenceColumn')}
                      eveningLabel={t('history.eveningShort')}
                      fonts={fonts}
                      isLast={index === monthListItems.length - 1}
                      locale={locale}
                      morningLabel={t('history.morningShort')}
                      onPress={record ? () => openRecord(record) : undefined}
                      record={record}
                      striped={index % 2 === 1}
                      variant="list"
                      weightUnit={weightUnit}
                    />
                  </View>
                );
              }}
              showsVerticalScrollIndicator={false}
              style={styles.listScrollView}
              windowSize={3}
            />
          </Animated.View>
        </View>
      </AppTabScene>
    );
  }

  return (
    <AppTabScene>
      <View style={styles.gestureSurface}>
        {pageHeader}
        <Animated.View
          pointerEvents={isSwitching ? 'none' : 'auto'}
          style={[styles.transitionContent, { transform: [{ translateX }] }]}
          {...panHandlers}
        >
          <AppScrollView
            contentContainerStyle={styles.calendarContent}
            directionalLockEnabled
            style={styles.scrollView}
          >
            <View style={styles.calendarBody}>
              <HistoryCalendar
                eveningLegend={t('history.eveningLegend')}
                fonts={fonts}
                locale={locale}
                month={visibleMonth}
                monthLabel={monthLabel}
                morningLegend={t('history.morningLegend')}
                notRecordedLabel={t('history.notRecorded')}
                nextMonthAccessibilityLabel={t('history.nextMonth')}
                onNextMonth={showNextMonth}
                onPreviousMonth={showPreviousMonth}
                onSelectDate={setSelectedDateKey}
                previousMonthAccessibilityLabel={t('history.previousMonth')}
                recordedLabel={t('history.recorded')}
                records={visibleRecords}
                selectedDateKey={activeSelectedDateKey}
              />

              <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
                {t('history.selectedDate')}
              </ScriptAwareText>
              {activeSelectedRecord ? (
                <HistoryRecordRow
                  accessibilityAction={t('history.openRecord')}
                  differenceLabel={t('history.differenceColumn')}
                  eveningLabel={t('history.eveningShort')}
                  fonts={fonts}
                  locale={locale}
                  morningLabel={t('history.morningShort')}
                  onPress={() => openRecord(activeSelectedRecord)}
                  record={activeSelectedRecord}
                  variant="selected"
                  weightUnit={weightUnit}
                />
              ) : (
                <View style={styles.emptyCard}>
                  <ScriptAwareText fonts={fonts} style={styles.emptyText}>
                    {t('history.noSelectedRecord')}
                  </ScriptAwareText>
                </View>
              )}
            </View>
          </AppScrollView>
        </Animated.View>
      </View>
    </AppTabScene>
  );
}
