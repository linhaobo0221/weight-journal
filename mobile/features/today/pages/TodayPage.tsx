import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useTodayViewModel } from '@/features/today/hooks/useTodayViewModel';
import { TodayNavigation } from '@/features/today/ui/TodayNavigation';
import { TodaySummary } from '@/features/today/ui/TodaySummary';
import { TodayWeightCard } from '@/features/today/ui/TodayWeightCard';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TodayPage.styles';

/** The first completed-onboarding destination, matching today-both-unrecorded. */
export default function TodayPage() {
  const scroll = useRef<ScrollView>(null);
  const { ready, language, copy, date, unit, goal, status } = useTodayViewModel();
  if (!ready) return null;
  return (
    <View style={styles.screen} testID="today-both-unrecorded">
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <AppText
              language={language}
              weight="bold"
              accessibilityRole="header"
              style={styles.title}
            >
              {copy.title}
            </AppText>
            <AppText language={language} style={styles.date}>
              {date}
            </AppText>
          </View>
          <View style={styles.badge}>
            <AppText language={language} weight="medium" style={styles.badgeLabel}>
              {status}
            </AppText>
          </View>
        </View>
        <TodayWeightCard language={language} copy={copy} unit={unit} />
        <TodaySummary language={language} copy={copy} goal={goal} />
      </ScrollView>
      <TodayNavigation
        language={language}
        copy={copy.tabs}
        onTodayPress={() => scroll.current?.scrollTo({ y: 0, animated: false })}
      />
    </View>
  );
}
