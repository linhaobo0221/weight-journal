import { useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { useHistoryController } from '../hooks/useHistoryController';
import { useHistoryTransition } from '../hooks/useHistoryTransition';
import { historyDateParts } from '../model/historyPresentation';
import { HistoryContent } from '../ui/HistoryContent';
import { HistoryHeader } from '../ui/HistoryHeader';
import { HistoryLoading } from '../ui/HistoryLoading';
import { HistoryMonthControl } from '../ui/HistoryMonthControl';
import { contentEndSpace, styles } from './HistoryPage.styles';

export default function HistoryPage() {
  const controller = useHistoryController();

  const { active, language, copy, presentation, previous, display } = controller;

  const scroll = useRef<ScrollView>(null);

  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });

  useScrollToTop(scrollToTop);

  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(20, 8);

  const transition = useHistoryTransition(
    display.transition,
    display.kind,
    display.direction,
    previous !== null,
    active,
    controller.finishTransition,
  );

  if (!controller.ready) return null;

  const initialLoading = !presentation && controller.loading && !controller.error;

  const navigation = {
    previousLabel: copy.calendar.previousMonth,
    nextLabel: copy.calendar.nextMonth,
    canPrevious: controller.canPrevious,
    canNext: controller.canNext,
    onMove: controller.moveMonth,
  };

  const content = {
    navigation,
    onSelect: controller.selectDay,
    onOpen: controller.openDay,
  };

  return (
    <View style={styles.screen} testID="history-page">
      <ScrollView
        ref={scroll}
        style={styles.scroll}
        contentContainerStyle={contentEndSpace(endSpace)}
        onLayout={onViewportLayout}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <View style={styles.content} onLayout={onBodyLayout}>
          <HistoryHeader
            language={language}
            title={initialLoading ? copy.history.loadingTitle : copy.history.title}
            subtitle={
              initialLoading
                ? copy.history.loadingSubtitle
                : presentation?.mode === 'calendar'
                  ? copy.history.calendarSubtitle
                  : copy.history.listSubtitle
            }
            toggle={
              presentation
                ? {
                    label: presentation.mode === 'list' ? copy.history.calendar : copy.history.list,
                    disabled: !active,
                    onPress: controller.switchMode,
                  }
                : undefined
            }
          />

          <View style={styles.body}>
            <InlineErrorNotice
              language={language}
              active={active}
              message={controller.error ? copy.entry.loadError : null}
              retry={{
                label: copy.common.retry,
                onPress: controller.retry,
                disabled: controller.loading || !active,
              }}
              testID="history-load-error"
            />

            {initialLoading && (
              <HistoryLoading language={language} copy={copy} month={controller.queryMonth} />
            )}

            {!presentation && !initialLoading && (
              <HistoryMonthControl
                {...navigation}
                language={language}
                label={historyDateParts(`${controller.queryMonth}-01`, language).month}
              />
            )}

            {presentation && (
              <View>
                <Animated.View style={transition.current}>
                  <HistoryContent
                    {...content}
                    view={presentation}
                    enabled={controller.enabled}
                    active={active && !previous}
                  />
                </Animated.View>

                {previous && (
                  <Animated.View
                    pointerEvents="none"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={[styles.previous, transition.previous]}
                  >
                    <HistoryContent {...content} view={previous} enabled={false} active={false} />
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
