import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HistoryDayMetrics.styles';

type Props = {
  language: AppLanguage;
  dailyLabel: string;
  daily: string;
  overnightLabel: string;
  overnight: string;
};

export function HistoryDayMetrics({
  language,
  dailyLabel,
  daily,
  overnightLabel,
  overnight,
}: Props) {
  return (
    <View style={styles.card}>
      {[
        { key: 'daily', label: dailyLabel, value: daily },
        { key: 'overnight', label: overnightLabel, value: overnight },
      ].map((metric) => (
        <View key={metric.key} style={styles.metric}>
          <AppText language={language} style={styles.label}>
            {metric.label}
          </AppText>

          <AppText language={language} style={styles.value}>
            {metric.value}
          </AppText>
        </View>
      ))}

      <View style={styles.divider} />
    </View>
  );
}
