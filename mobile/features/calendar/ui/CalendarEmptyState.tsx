import { View } from 'react-native';
import EmptyMonth from '@/assets/calendar/empty-month.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './CalendarEmptyState.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['calendar'];
  enabled: boolean;
  onRecordToday: () => void;
};

export function CalendarEmptyState({ language, copy, enabled, onRecordToday }: Props) {
  return (
    <View style={styles.content} testID="calendar-empty">
      <View style={styles.card}>
        <View
          style={styles.illustration}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <EmptyMonth width="100%" height="100%" />
        </View>
        <View style={styles.titleSlot}>
          <AppText language={language} weight="medium" style={styles.title}>
            {copy.emptyTitle}
          </AppText>
        </View>
        <View style={styles.descriptionSlot}>
          <AppText language={language} style={styles.description}>
            {copy.emptyDescription}
          </AppText>
        </View>
      </View>
      <PrimaryButton
        language={language}
        label={copy.recordToday}
        disabled={!enabled}
        onPress={onRecordToday}
        testID="calendar-record-today"
      />
    </View>
  );
}
