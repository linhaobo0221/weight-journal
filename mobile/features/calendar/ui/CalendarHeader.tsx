import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import type { useCalendarTransition } from '../hooks/useCalendarTransition';
import { styles } from './CalendarHeader.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['calendar'];
  month: string;
  previousMonth: string | null;
  canPrevious: boolean;
  canNext: boolean;
  busy: boolean;
  transition: ReturnType<typeof useCalendarTransition>;
  onMove: (direction: -1 | 1) => void;
};

export function CalendarHeader({
  language,
  copy,
  month,
  previousMonth,
  canPrevious,
  canNext,
  busy,
  transition,
  onMove,
}: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <AppText language={language} weight="bold" accessibilityRole="header" style={styles.title}>
          {copy.title}
        </AppText>

        <View style={styles.month} accessibilityState={{ busy }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.previousMonth}
            accessibilityState={{ disabled: !canPrevious }}
            disabled={!canPrevious}
            onPress={() => onMove(-1)}
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            testID="calendar-previous-month"
          >
            <AppText
              language={language}
              style={[styles.arrowText, !canPrevious && styles.disabledArrow]}
            >
              {'‹'}
            </AppText>
          </Pressable>

          <View style={styles.monthLabel}>
            <Animated.View style={transition.current}>
              <AppText
                language={language}
                weight="medium"
                style={styles.monthText}
                accessibilityLiveRegion="polite"
              >
                {month}
              </AppText>
            </Animated.View>

            {previousMonth && (
              <Animated.View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[styles.previous, transition.previous]}
              >
                <AppText language={language} weight="medium" style={styles.monthText}>
                  {previousMonth}
                </AppText>
              </Animated.View>
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.nextMonth}
            accessibilityState={{ disabled: !canNext }}
            disabled={!canNext}
            onPress={() => onMove(1)}
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
            testID="calendar-next-month"
          >
            <AppText
              language={language}
              style={[styles.arrowText, !canNext && styles.disabledArrow]}
            >
              {'›'}
            </AppText>
          </Pressable>
        </View>
      </View>

      <View style={styles.subtitleSlot}>
        <AppText language={language} style={styles.subtitle}>
          {copy.subtitle}
        </AppText>
      </View>
    </View>
  );
}
