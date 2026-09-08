import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useReminderTimeController } from '@/features/onboarding/hooks/useReminderTimeController';
import { OnboardingHeader } from '@/features/onboarding/ui/OnboardingHeader';
import { ReminderTimeDisplay } from '@/features/onboarding/ui/ReminderTimeDisplay';
import { TimeWheel } from '@/features/onboarding/ui/TimeWheel';
import type { ReminderPeriod } from '@/features/settings';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './ReminderTimePage.styles';

export default function ReminderTimePage() {
  const { period } = useLocalSearchParams<{ period?: string | string[] }>();

  if (period !== 'morning' && period !== 'evening')
    return <Redirect href={onboardingRoutes.reminder} />;

  // Changing the period creates a fresh editor; pending selections never cross periods.
  return <ReminderTimeEditor key={period} period={period} />;
}

function ReminderTimeEditor({ period }: { period: ReminderPeriod }) {
  const controller = useReminderTimeController(period);

  const { language, copy, scale } = controller;
  const content = copy.reminderTime[period];

  return (
    <GestureDetector gesture={controller.scrollGesture}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <OnboardingHeader
          title={content.title}
          subtitle={copy.reminderTime.subtitle}
          language={language}
          back={{ label: copy.common.back, onPress: controller.back }}
        />

        <View style={styles.body}>
          <ReminderTimeDisplay
            period={period}
            label={content.label}
            language={language}
            scale={scale}
            displayProps={controller.displayProps}
          />

          <TimeWheel
            hour={controller.hour}
            minute={controller.minute}
            tone={period}
            language={language}
            copy={copy.reminderTime}
            scale={scale}
            reduceMotion={controller.reduceMotion}
          />

          <View style={styles.notice}>
            <AppText language={language} weight="medium" style={styles.noticeTitle}>
              {content.noticeTitle}
            </AppText>

            <AppText language={language} style={styles.noticeBody}>
              {content.noticeBody}
            </AppText>
          </View>
        </View>

        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <PrimaryButton
            language={language}
            label={copy.reminderTime.save}
            onPress={controller.save}
            testID="reminder-time-save"
          />
        </SafeAreaView>
      </ScrollView>
    </GestureDetector>
  );
}
