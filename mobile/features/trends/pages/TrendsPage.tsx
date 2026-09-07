import { useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { spacing } from '@/shared/constants/designTokens';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { AppText } from '@/shared/ui/AppText';
import { DataLoadingCard } from '@/shared/ui/DataLoadingCard';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { useTrendLoadMotion } from '../hooks/useTrendLoadMotion';
import { useTrendsController } from '../hooks/useTrendsController';
import { useTrendTransition } from '../hooks/useTrendTransition';
import { TrendDetails } from '../ui/TrendDetails';
import { TrendPeriodControl } from '../ui/TrendPeriodControl';
import { contentEndSpace, styles } from './TrendsPage.styles';

export default function TrendsPage() {
  const controller = useTrendsController();
  const { presentation, selection, copy, language, active, loading, error } = controller;
  const loadedStyle = useTrendLoadMotion(presentation !== null, active);
  const transition = useTrendTransition(
    selection.transition,
    selection.previous !== null,
    active,
    controller.finishTransition,
  );
  const scroll = useRef<ScrollView>(null);
  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });
  useScrollToTop(scrollToTop);
  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(
    spacing.card,
    spacing.small,
  );
  if (!controller.ready) return null;
  return (
    <View style={styles.screen} testID={`trends-${selection.period}-screen`}>
      <ScrollView
        ref={scroll}
        style={styles.scroll}
        contentContainerStyle={contentEndSpace(endSpace)}
        onLayout={onViewportLayout}
        alwaysBounceVertical={false}
        contentInsetAdjustmentBehavior="never"
      >
        <View style={styles.content} onLayout={onBodyLayout}>
          <View style={styles.header}>
            <View style={styles.titleGroup}>
              <AppText
                language={language}
                weight="bold"
                accessibilityRole="header"
                style={styles.title}
              >
                {copy.trends.title}
              </AppText>
              <View style={styles.subtitleSlot}>
                <AppText language={language} style={styles.subtitle}>
                  {copy.trends.subtitle}
                </AppText>
              </View>
            </View>
            <View style={styles.target}>
              <AppText language={language} style={styles.targetText}>
                {presentation?.target ?? copy.trends.goal.replace('{value}', '—')}
              </AppText>
            </View>
          </View>
          <TrendPeriodControl
            period={selection.period}
            language={language}
            copy={copy.trends}
            active={active}
            enabled={active && !!presentation}
            onSelect={controller.selectPeriod}
          />
          {loading && !presentation && (
            <DataLoadingCard
              language={language}
              title={copy.common.loadingRecordsTitle}
              caption={copy.common.loadingRecordsCaption}
              testID="trends-loading"
            />
          )}
          <InlineErrorNotice
            message={error && !loading ? copy.entry.loadError : null}
            language={language}
            active={active}
            retry={{ label: copy.common.retry, onPress: controller.retry, disabled: loading }}
            testID="trends-load-error"
          />
          {presentation && (
            <Animated.View style={[styles.transition, loadedStyle]}>
              <Animated.View style={transition.currentStyle}>
                <TrendDetails
                  view={presentation}
                  copy={copy.trends}
                  enabled={active && !selection.previous}
                  onSelect={controller.selectDay}
                />
              </Animated.View>
              {selection.previous && (
                <Animated.View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.previous, transition.previousStyle]}
                >
                  <TrendDetails
                    view={selection.previous}
                    copy={copy.trends}
                    enabled={false}
                    onSelect={controller.selectDay}
                  />
                </Animated.View>
              )}
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
