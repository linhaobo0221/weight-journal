import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTodayRecordFeedback } from '@/features/today/hooks/useTodayRecordFeedback';
import { useTodayViewModel } from '@/features/today/hooks/useTodayViewModel';
import { TodayNavigation } from '@/features/today/ui/TodayNavigation';
import { TodaySummary } from '@/features/today/ui/TodaySummary';
import { TodayWeightCard } from '@/features/today/ui/TodayWeightCard';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { styles } from './TodayPage.styles';

/** SQLite owns all four today states; the same card survives refreshes and save returns. */
export default function TodayPage() {
  const scroll = useRef<ScrollView>(null);
  const {
    ready,
    language,
    copy,
    date,
    records,
    presentation,
    active,
    loading,
    error,
    canRecord,
    record,
    retry,
  } = useTodayViewModel();
  const feedback = useTodayRecordFeedback(records);
  if (!ready) return null;
  return (
    <View style={styles.screen} testID={presentation?.screenId ?? 'today-loading'}>
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <AppText
              language={language}
              weight="bold"
              accessibilityRole="header"
              style={styles.title}
            >
              {copy.today.title}
            </AppText>
            <AppText language={language} style={styles.date}>
              {date}
            </AppText>
          </View>
          {presentation && (
            <Animated.View style={[styles.badge, feedback.badgeStyle]}>
              <AppText language={language} weight="medium" style={styles.badgeLabel}>
                {presentation.status}
              </AppText>
            </Animated.View>
          )}
        </View>
        {loading && !presentation && (
          <AppText language={language} style={styles.loading}>
            {copy.entry.loading}
          </AppText>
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
            <TodayWeightCard
              language={language}
              copy={copy.today}
              unit={presentation.unit}
              periods={presentation.periods}
              readoutStyles={{ morning: feedback.morningStyle, evening: feedback.eveningStyle }}
              disabled={!canRecord}
              onRecord={record}
            />
            <TodaySummary
              language={language}
              copy={copy.today}
              presentation={presentation}
              morningPointProps={feedback.morningPointProps}
              eveningPointProps={feedback.eveningPointProps}
            />
          </>
        )}
      </ScrollView>
      <TodayNavigation
        language={language}
        copy={copy.today.tabs}
        onTodayPress={() => scroll.current?.scrollTo({ y: 0, animated: false })}
      />
    </View>
  );
}
