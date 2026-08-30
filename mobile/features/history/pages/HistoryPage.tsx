import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, FlatList, ScrollView, View } from 'react-native';

import SearchIcon from '@/assets/icons/search.svg';
import {
  type HistoryDayRecord,
  useHistoryRecord,
} from '@/features/history/context/HistoryRecordContext';
import { useHistoryViewSwipe } from '@/features/history/hooks/useHistoryViewSwipe';
import { HistoryCalendar } from '@/features/history/ui/HistoryCalendar';
import { HistoryMonthHeader } from '@/features/history/ui/HistoryMonthHeader';
import { HistoryMonthTableHeader } from '@/features/history/ui/HistoryMonthTableHeader';
import { HistoryRecordRow } from '@/features/history/ui/HistoryRecordRow';
import { type HistoryView, HistoryViewControl } from '@/features/history/ui/HistoryViewControl';
import {
  type CalendarMonth,
  formatHistoryMonth,
  getCalendarMonthDateKeysDescending,
  getHistoryDateParts,
  isDateKeyInCalendarMonth,
  shiftCalendarMonth,
} from '@/features/history/utils/historyDates';
import { routes } from '@/shared/constants/routes';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryPage.styles';

type HistoryPageHeaderProps = {
  calendarLabel: string;
  fonts: LocalizedFontFamilies;
  listLabel: string;
  onViewChange: (view: HistoryView) => void;
  searchLabel: string;
  title: string;
  view: HistoryView;
};

function HistoryPageHeader({
  calendarLabel,
  fonts,
  listLabel,
  onViewChange,
  searchLabel,
  title,
  view,
}: HistoryPageHeaderProps) {
  return (
    <View style={styles.headerArea}>
      <View style={styles.titleRow}>
        <ScriptAwareText fonts={fonts} style={styles.title} weight="bold">
          {title}
        </ScriptAwareText>
        <View accessibilityElementsHidden style={styles.searchLabel}>
          <ScriptAwareText fonts={fonts} style={styles.searchText}>
            {searchLabel}
          </ScriptAwareText>
          <SearchIcon height={12} width={12} />
        </View>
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
  const { fonts, locale, t } = useAppTranslation();
  const { currentDate, timeZone } = useCurrentDeviceTime();
  const { records, selectDate, selectedDateKey, selectedRecord } = useHistoryRecord();
  const currentParts = getHistoryDateParts(currentDate, timeZone);
  const [view, setView] = useState<HistoryView>('calendar');
  const [visibleMonth, setVisibleMonth] = useState<CalendarMonth>(() => ({
    month: currentParts.month,
    year: currentParts.year,
  }));

  useEffect(() => {
    setVisibleMonth({ month: currentParts.month, year: currentParts.year });
  }, [currentParts.month, currentParts.year]);

  const visibleRecords = useMemo(
    () => records.filter((record) => isDateKeyInCalendarMonth(record.dateKey, visibleMonth)),
    [records, visibleMonth],
  );
  const monthListItems = useMemo(() => {
    const recordByDate = new Map(visibleRecords.map((record) => [record.dateKey, record]));

    return getCalendarMonthDateKeysDescending(visibleMonth).map((dateKey) => ({
      dateKey,
      record: recordByDate.get(dateKey) ?? null,
    }));
  }, [visibleMonth, visibleRecords]);
  const activeSelectedDateKey =
    selectedDateKey && isDateKeyInCalendarMonth(selectedDateKey, visibleMonth)
      ? selectedDateKey
      : null;
  const activeSelectedRecord = selectedRecord && activeSelectedDateKey ? selectedRecord : null;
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

    selectDate(record.dateKey);
    router.push(routes.historyDay);
  };
  const showPreviousMonth = () => setVisibleMonth((month) => shiftCalendarMonth(month, -1));
  const showNextMonth = () => setVisibleMonth((month) => shiftCalendarMonth(month, 1));

  const pageHeader = (
    <HistoryPageHeader
      calendarLabel={t('history.calendar')}
      fonts={fonts}
      listLabel={t('history.list')}
      onViewChange={handleViewChange}
      searchLabel={t('history.search')}
      title={t('history.title')}
      view={view}
    />
  );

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
              renderItem={({ index, item }) => {
                const record = item.record;

                return (
                  <View style={styles.listRowContainer}>
                    <HistoryRecordRow
                      accessibilityAction={t('history.openRecord')}
                      dateKey={item.dateKey}
                      eveningLabel={t('history.eveningShort')}
                      fonts={fonts}
                      isLast={index === monthListItems.length - 1}
                      locale={locale}
                      morningLabel={t('history.morningShort')}
                      onPress={record ? () => openRecord(record) : undefined}
                      record={record}
                      striped={index % 2 === 1}
                      variant="list"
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
          <ScrollView
            alwaysBounceVertical={false}
            bounces={false}
            contentContainerStyle={styles.calendarContent}
            contentInsetAdjustmentBehavior="never"
            directionalLockEnabled
            overScrollMode="never"
            showsVerticalScrollIndicator={false}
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
                nextMonthAccessibilityLabel={t('history.nextMonth')}
                onNextMonth={showNextMonth}
                onPreviousMonth={showPreviousMonth}
                onSelectDate={selectDate}
                previousMonthAccessibilityLabel={t('history.previousMonth')}
                records={visibleRecords}
                selectedDateKey={activeSelectedDateKey}
                selectedLegend={t('history.selectedLegend')}
              />

              <ScriptAwareText fonts={fonts} style={styles.sectionTitle} weight="bold">
                {t('history.selectedDate')}
              </ScriptAwareText>
              {activeSelectedRecord ? (
                <HistoryRecordRow
                  accessibilityAction={t('history.openRecord')}
                  eveningLabel={t('history.eveningShort')}
                  fonts={fonts}
                  locale={locale}
                  morningLabel={t('history.morningShort')}
                  onPress={() => openRecord(activeSelectedRecord)}
                  record={activeSelectedRecord}
                  variant="selected"
                />
              ) : (
                <View style={styles.emptyCard}>
                  <ScriptAwareText fonts={fonts} style={styles.emptyText}>
                    {t('history.noSelectedRecord')}
                  </ScriptAwareText>
                </View>
              )}
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </AppTabScene>
  );
}
