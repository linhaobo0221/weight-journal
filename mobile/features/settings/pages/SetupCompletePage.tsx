import { useLocales } from 'expo-localization';
import { ScrollView, View } from 'react-native';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { formatLocalTime } from '@/shared/utils/localTime';
import { formatWeight } from '@/shared/utils/weight';
import { styles } from './SetupCompletePage.styles';

/** Temporary completion boundary: every displayed preference has been read from SQLite. */
export default function SetupCompletePage() {
  const { settings } = useAppSettings();
  const locales = useLocales();
  if (!settings) return null;
  const language = resolveLanguage(
    settings.language,
    locales.map((locale) => locale.languageTag),
  );
  const copy = translations[language];
  const rows = [
    { key: 'unit', label: copy.unit.title, value: copy.unit.symbols[settings.weightUnit] },
    {
      key: 'height',
      label: copy.height.label,
      value:
        settings.heightCm === null
          ? copy.completion.unset
          : `${settings.heightCm} ${copy.height.unit}`,
    },
    {
      key: 'goal',
      label: copy.goal.label,
      value:
        settings.goalWeightGrams === null
          ? copy.completion.unset
          : `${formatWeight(settings.goalWeightGrams, settings.weightUnit)} ${copy.unit.symbols[settings.weightUnit]}`,
    },
    ...(['morning', 'evening'] as const).map((period) => ({
      key: period,
      label: copy.reminder[period].label,
      value: `${settings.reminders[period].enabled ? copy.completion.on : copy.completion.off} · ${formatLocalTime(settings.reminders[period].minuteOfDay)}`,
    })),
  ];
  const notification =
    settings.notification.allowed === null
      ? copy.notification.unavailable
      : settings.notification.allowed
        ? copy.completion.notificationEnabled
        : copy.notification.notEnabled;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <AppText language={language} weight="bold" accessibilityRole="header" style={styles.title}>
          {copy.completion.title}
        </AppText>
        <AppText language={language} style={styles.subtitle}>
          {copy.completion.subtitle}
        </AppText>
      </View>
      <View style={styles.card}>
        {rows.map((row) => (
          <View key={row.key} style={styles.row}>
            <AppText language={language} style={styles.label}>
              {row.label}
            </AppText>
            <AppText language={language} style={styles.value}>
              {row.value}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.card}>
        <AppText language={language} style={styles.status}>
          {notification}
        </AppText>
        {settings.notification.syncState === 'error' && (
          <AppText language={language} style={styles.notice}>
            {copy.notification.syncError}
          </AppText>
        )}
      </View>
    </ScrollView>
  );
}
