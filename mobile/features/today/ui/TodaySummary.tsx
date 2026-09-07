import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TodaySummary.styles';

type Props = { language: AppLanguage; copy: Translations['today']; goal: string };

/** Missing records remain missing in metrics, chart points and goal progress. */
export function TodaySummary({ language, copy, goal }: Props) {
  return (
    <View style={styles.summary}>
      <View style={styles.metrics}>
        {(['dailyDifference', 'overnightChange'] as const).map((key) => (
          <View key={key} style={styles.metric}>
            <AppText language={language} weight="medium" style={styles.metricLabel}>
              {copy[key]}
            </AppText>
            <AppText language="en" weight="medium" style={styles.metricValue}>
              —
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.rhythm}>
        <View style={styles.rhythmHeading}>
          <AppText language={language} weight="medium" style={styles.rhythmTitle}>
            {copy.rhythm}
          </AppText>
          <AppText language={language} style={styles.rhythmHint}>
            {copy.rhythmHint}
          </AppText>
        </View>
        <View style={styles.chart}>
          {(['lastNight', 'thisMorning', 'tonight'] as const).map((key) => (
            <View key={key} style={styles.point}>
              <AppText language="en" weight="medium" style={styles.pointValue}>
                —
              </AppText>
              <AppText
                language={language}
                style={[styles.pointLabel, key === 'thisMorning' && styles.morningLabel]}
              >
                {copy[key]}
              </AppText>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.goal}>
        <View style={styles.goalHeading}>
          <AppText
            language={language}
            style={styles.goalLabel}
          >{`${copy.goalWeight}  ${goal}`}</AppText>
          <AppText language="en" style={styles.goalPercent}>
            —
          </AppText>
        </View>
        <View style={styles.goalTrack} />
        <AppText language={language} style={styles.goalDistance}>
          {copy.goalRemaining.replace('{value}', '—')}
        </AppText>
      </View>
    </View>
  );
}
