import { useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { WeightPairCard } from '@/features/records';
import { useTodayViewModel } from '@/features/today/hooks/useTodayViewModel';
import { TodaySummary } from '@/features/today/ui/TodaySummary';
import { spacing } from '@/shared/constants/designTokens';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { AppText } from '@/shared/ui/AppText';
import { DataLoadingCard } from '@/shared/ui/DataLoadingCard';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { getScrollContentStyle, styles } from './TodayPage.styles';

/** 四态均由 SQLite 派生，刷新和保存返回继续复用同一张卡片。 */
export default function TodayPage() {
  const scroll = useRef<ScrollView>(null);

  const scrollToTop = useRef({
    scrollToTop: () => scroll.current?.scrollTo({ y: 0, animated: false }),
  });

  useScrollToTop(scrollToTop);

  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(
    spacing.card,
    spacing.small,
  );

  const {
    ready,
    language,
    copy,
    date,
    presentation,
    active,
    loading,
    error,
    canRecord,
    record,
    retry,
  } = useTodayViewModel();

  if (!ready) {
    return null;
  }

  return (
    <View style={styles.screen} testID={presentation?.screenId ?? 'today-loading'}>
      <ScrollView
        ref={scroll}
        style={styles.scroll}
        contentContainerStyle={getScrollContentStyle(endSpace)}
        onLayout={onViewportLayout}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <View style={styles.content} onLayout={onBodyLayout}>
          <View style={styles.header}>
            <View style={styles.titleGroup}>
              <View style={styles.titleSlot}>
                <AppText
                  language={language}
                  weight="bold"
                  accessibilityRole="header"
                  style={styles.title}
                >
                  {copy.today.title}
                </AppText>
              </View>

              <View style={styles.dateSlot}>
                <AppText language={language} style={styles.date}>
                  {date}
                </AppText>
              </View>
            </View>

            {presentation && (
              <View style={styles.badge}>
                <View style={styles.badgeLabelSlot}>
                  <AppText language={language} weight="medium" style={styles.badgeLabel}>
                    {presentation.status}
                  </AppText>
                </View>
              </View>
            )}
          </View>

          {loading && !presentation && (
            <DataLoadingCard
              language={language}
              title={copy.common.loadingRecordsTitle}
              caption={copy.common.loadingRecordsCaption}
              testID="today-records-loading"
            />
          )}

          <InlineErrorNotice
            language={language}
            message={error ? copy.entry.loadError : null}
            active={active}
            retry={{ label: copy.common.retry, onPress: retry, disabled: loading }}
            testID="today-load-error"
          />

          {presentation && (
            <>
              <WeightPairCard
                language={language}
                testID="today"
                unit={presentation.unit}
                periods={presentation.periods}
                disabled={!canRecord}
                onRecord={record}
              />

              <TodaySummary language={language} copy={copy.today} presentation={presentation} />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
