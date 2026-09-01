import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useReminderTimePage } from '@/features/settings/hooks/useReminderTimePage';
import { TimeWheelPicker } from '@/features/settings/ui/TimeWheelPicker';
import type { AppReminderPeriod, AppSettings } from '@/infra/app-data/appDataTypes';
import type { TranslationKey } from '@/shared/constants/translations';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './ReminderTimePage.styles';

type ReminderTimePageProps = {
  period: AppReminderPeriod;
};

type ReminderTimePageConfig = {
  descriptionKey: TranslationKey;
  recommendationKey: TranslationKey;
  titleKey: TranslationKey;
};

const PAGE_CONFIG: Record<AppReminderPeriod, ReminderTimePageConfig> = {
  evening: {
    descriptionKey: 'reminderTime.eveningDescription',
    recommendationKey: 'reminderTime.eveningRecommendation',
    titleKey: 'reminderTime.eveningTitle',
  },
  morning: {
    descriptionKey: 'reminderTime.morningDescription',
    recommendationKey: 'reminderTime.morningRecommendation',
    titleKey: 'reminderTime.morningTitle',
  },
};

export function ReminderTimePage({ period }: ReminderTimePageProps) {
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  const initialReminderTime =
    period === 'morning'
      ? settingsQuery.data.morningReminderTime
      : settingsQuery.data.eveningReminderTime;

  return (
    <ReminderTimeEditorPage
      key={`${period}-${initialReminderTime}`}
      period={period}
      settings={settingsQuery.data}
    />
  );
}

type ReminderTimeEditorPageProps = {
  period: AppReminderPeriod;
  settings: AppSettings;
};

function ReminderTimeEditorPage({ period, settings }: ReminderTimeEditorPageProps) {
  const { fonts, locale, t } = useAppTranslation();
  const config = PAGE_CONFIG[period];
  const { handleBackPress, handleSavePress, hour, minute, reminderTime, setHour, setMinute } =
    useReminderTimePage(period, settings, locale);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('reminderTime.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID="reminder-time.back"
        title={t(config.titleKey)}
      />

      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <ScriptAwareText fonts={fonts} style={styles.heading} weight="medium">
          {t('reminderTime.heading')}
        </ScriptAwareText>
        <ScriptAwareText fonts={fonts} style={styles.description}>
          {t(config.descriptionKey)}
        </ScriptAwareText>
        <View style={styles.timeCard}>
          <ScriptAwareText fonts={fonts} style={styles.timeLabel}>
            {t('reminderTime.timeLabel')}
          </ScriptAwareText>
          <Text style={styles.currentTime}>{reminderTime}</Text>
        </View>
        <TimeWheelPicker
          hour={hour}
          hourAccessibilityLabel={t('reminderTime.hourAccessibility')}
          minute={minute}
          minuteAccessibilityLabel={t('reminderTime.minuteAccessibility')}
          onHourChange={setHour}
          onMinuteChange={setMinute}
        />
        <ScriptAwareText fonts={fonts} style={styles.recommendation}>
          {t(config.recommendationKey)}
        </ScriptAwareText>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          fonts={fonts}
          label={t('reminderTime.save')}
          onPress={handleSavePress}
          testID="reminder-time.save"
        />
      </View>
    </SafeAreaView>
  );
}
