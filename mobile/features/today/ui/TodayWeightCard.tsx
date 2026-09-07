import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { RecordPeriod } from '@/features/records';
import type { useTodayRecordFeedback } from '@/features/today/hooks/useTodayRecordFeedback';
import type { PeriodPresentation } from '@/features/today/model/todayPresentation';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { TodayHorizon } from './TodayHorizon';
import { styles } from './TodayWeightCard.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['today'];
  unit: string;
  periods: Record<RecordPeriod, PeriodPresentation>;
  readoutStyles: Record<RecordPeriod, ReturnType<typeof useTodayRecordFeedback>['morningStyle']>;
  disabled: boolean;
  onRecord: (period: RecordPeriod) => void;
};

/** One persistent surface for all four states; M03 animates only committed readouts. */
export function TodayWeightCard({
  language,
  copy,
  unit,
  periods,
  readoutStyles,
  disabled,
  onRecord,
}: Props) {
  return (
    <View style={styles.card} testID="today-weight-card">
      <TodayHorizon />
      {(['morning', 'evening'] as const).map((period) => {
        const evening = period === 'evening';
        const Icon = evening ? MoonIcon : SunIcon;
        const value = periods[period];
        const action = value.recorded ? copy.edit : copy.record;
        return (
          <Pressable
            key={period}
            style={({ pressed }) => [styles.period, pressed && styles.pressed]}
            disabled={disabled}
            onPress={() => onRecord(period)}
            accessibilityRole="button"
            accessibilityLabel={`${value.label} · ${value.value} ${unit} · ${action}`}
            accessibilityState={{ disabled }}
            testID={`today-${period}-record`}
          >
            <View style={styles.heading}>
              <View style={styles.labelRow}>
                <View style={styles.icon} accessibilityElementsHidden>
                  <Icon width={20} height={20} />
                </View>
                <AppText
                  language={language}
                  weight="medium"
                  style={[styles.label, evening && styles.eveningText]}
                >
                  {value.label}
                </AppText>
              </View>
              <AppText language={language} style={[styles.action, evening && styles.eveningMuted]}>
                {action}
              </AppText>
            </View>
            <Animated.View style={[styles.valueRow, readoutStyles[period]]}>
              <AppText
                language="en"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
                style={[styles.value, evening && styles.eveningText]}
              >
                {value.value}
              </AppText>
              <AppText language={language} style={[styles.unit, evening && styles.eveningMuted]}>
                {unit}
              </AppText>
            </Animated.View>
            <AppText language={language} style={[styles.hint, evening && styles.eveningMuted]}>
              {value.hint}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
