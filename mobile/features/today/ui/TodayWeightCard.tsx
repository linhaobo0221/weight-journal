import { Pressable, View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { TodayHorizon } from './TodayHorizon';
import { styles } from './TodayWeightCard.styles';

type Props = { language: AppLanguage; copy: Translations['today']; unit: string };

/** Both unrecorded periods share one surface; recording is a later approved page. */
export function TodayWeightCard({ language, copy, unit }: Props) {
  return (
    <View style={styles.card} testID="today-weight-card">
      <TodayHorizon />
      {(['morning', 'evening'] as const).map((period) => {
        const evening = period === 'evening';
        const Icon = evening ? MoonIcon : SunIcon;
        return (
          <Pressable
            key={period}
            style={styles.period}
            disabled
            accessibilityRole="button"
            accessibilityLabel={`${copy[period].label} · ${copy.record}`}
            accessibilityState={{ disabled: true }}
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
                  {copy[period].label}
                </AppText>
              </View>
              <AppText language={language} style={[styles.action, evening && styles.eveningMuted]}>
                {copy.record}
              </AppText>
            </View>
            <View style={styles.valueRow}>
              <AppText language="en" style={[styles.value, evening && styles.eveningText]}>
                —
              </AppText>
              <AppText language={language} style={[styles.unit, evening && styles.eveningMuted]}>
                {unit}
              </AppText>
            </View>
            <AppText language={language} style={[styles.hint, evening && styles.eveningMuted]}>
              {copy[period].hint}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
