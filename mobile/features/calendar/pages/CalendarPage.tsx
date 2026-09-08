import { useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { spacing } from '@/shared/constants/designTokens';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { DataLoadingCard } from '@/shared/ui/DataLoadingCard';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { useCalendarController } from '../hooks/useCalendarController';
import { useCalendarTransition } from '../hooks/useCalendarTransition';
import { CalendarContent } from '../ui/CalendarContent';
import { CalendarHeader } from '../ui/CalendarHeader';
import { CalendarPeriodControl } from '../ui/CalendarPeriodControl';
import { contentEndSpace, styles } from './CalendarPage.styles';

export default function CalendarPage() {
  const controller = useCalendarController();

  const { presentation, previous, display, language, copy, active, loading, error } = controller;

  const transition = useCalendarTransition({
    id: display.transition,
    kind: display.kind,
    direction: display.direction,
    pending: previous !== null,
    active,
    finish: controller.finishTransition,
  });

  const scroll = useRef<ScrollView>(null);

  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });

  useScrollToTop(scrollToTop);

  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(28, spacing.small);

  const enabled = active && !loading && !error;

  if (!controller.ready) {
    return null;
  }

  return (
    <View style={styles.screen} testID={`calendar-${presentation?.period ?? 'morning'}-screen`}>
      <ScrollView
        ref={scroll}
        style={styles.scroll}
        contentContainerStyle={contentEndSpace(endSpace)}
        onLayout={onViewportLayout}
        alwaysBounceVertical={false}
        contentInsetAdjustmentBehavior="never"
      >
        <View style={styles.content} onLayout={onBodyLayout}>
          <CalendarHeader
            language={language}
            copy={copy.calendar}
            month={controller.monthLabel}
            previousMonth={previous?.monthLabel ?? null}
            canPrevious={controller.canPrevious}
            canNext={controller.canNext}
            busy={loading}
            transition={transition}
            onMove={controller.moveMonth}
          />

          <View style={styles.period}>
            <CalendarPeriodControl
              period={presentation?.period ?? 'morning'}
              language={language}
              copy={copy.calendar}
              active={active}
              enabled={active && presentation !== null}
              onSelect={controller.selectPeriod}
            />
          </View>

          <View style={styles.body}>
            {loading && !presentation && (
              <DataLoadingCard
                language={language}
                title={copy.common.loadingRecordsTitle}
                caption={copy.common.loadingRecordsCaption}
                testID="calendar-loading"
              />
            )}

            <InlineErrorNotice
              message={error ? copy.entry.loadError : null}
              language={language}
              active={active}
              retry={{ label: copy.common.retry, onPress: controller.retry, disabled: loading }}
              testID="calendar-load-error"
            />

            {presentation && (
              <View>
                <Animated.View style={transition.current}>
                  <CalendarContent
                    view={presentation}
                    gridStyle={transition.currentGrid}
                    active={active && previous === null}
                    enabled={enabled}
                    onSelect={controller.selectDay}
                    onRecordToday={controller.recordToday}
                  />
                </Animated.View>

                {previous && (
                  <Animated.View
                    pointerEvents="none"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={[styles.previous, transition.previous]}
                  >
                    <CalendarContent
                      view={previous}
                      gridStyle={transition.previousGrid}
                      active={false}
                      enabled
                      onSelect={controller.selectDay}
                      onRecordToday={controller.recordToday}
                    />
                  </Animated.View>
                )}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
