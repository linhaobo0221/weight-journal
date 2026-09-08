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

/**
 * 趋势 Tab 的页面组合入口：Controller 提供数据和动作，页面负责加载 / 错误 / 内容分支。
 * TrendPeriodControl → selectPeriod，TrendChart → selectDay，错误重试 → refresh；
 * 本文件不承担查询、统计或坐标计算。底部 Tab 和真实安全区由外层导航管理。
 */
export default function TrendsPage() {
  const controller = useTrendsController();

  const { presentation, selection, copy, language, active, loading, error } = controller;

  // 首份完整呈现使用 M10；周月切换使用 M05，两者分别处理加载和周期变化。
  const loadedStyle = useTrendLoadMotion(presentation !== null, active);

  const transition = useTrendTransition({
    transition: selection.transition,
    pending: selection.previous !== null,
    active,
    finish: controller.finishTransition,
  });

  const scroll = useRef<ScrollView>(null);

  // 再次点击当前 Tab 时回到页顶，交给 Expo Router 的 Tab 语义处理。
  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });

  useScrollToTop(scrollToTop);

  // 按实际视口和正文高度计算末尾留白；短屏允许滚动，不缩小内容来凑一屏。
  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(
    spacing.card,
    spacing.small,
  );

  if (!controller.ready) {
    return null;
  }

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

          {/* 尚无完整呈现才显示加载卡；已有快照的刷新继续显示旧内容，失败单独提示。 */}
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

              {/* 旧呈现仅用于淡出，禁止触摸并从读屏中隐藏，避免两套内容同时响应。 */}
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
