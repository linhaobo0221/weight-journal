import { View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { DataLoadingMessage } from '@/shared/ui/DataLoadingMessage';
import { styles } from './HistoryLoading.styles';

export function HistoryLoading({
  language,
  copy,
  month,
}: {
  language: AppLanguage;
  copy: Translations;
  month: string;
}) {
  return (
    <View style={styles.content} testID="history-loading">
      <View style={styles.month}>
        <AppText language={language} style={styles.monthLabel}>
          {month.replace('-', ' / ')}
        </AppText>
      </View>

      <View style={styles.card}>
        <View style={styles.weekdays}>
          {copy.calendar.weekdays.map((day) => (
            <AppText key={day} language={language} style={styles.weekday}>
              {day}
            </AppText>
          ))}
        </View>

        <View style={styles.divider} />

        <View style={styles.message}>
          <DataLoadingMessage
            language={language}
            title={copy.common.loadingRecordsTitle}
            caption={copy.common.loadingRecordsCaption}
          />
        </View>
      </View>
    </View>
  );
}
