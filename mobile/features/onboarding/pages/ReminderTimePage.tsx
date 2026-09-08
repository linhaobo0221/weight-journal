import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingRoutes } from '@/features/onboarding/constants/routes';
import { useReminderTimeController } from '@/features/onboarding/hooks/useReminderTimeController';
import { OnboardingHeader } from '@/features/onboarding/ui/OnboardingHeader';
import type { ReminderPeriod } from '@/features/settings';
import { InfoNotice } from '@/shared/ui/InfoNotice';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { TimeReadout } from '@/shared/ui/TimeReadout';
import { TimeWheel } from '@/shared/ui/TimeWheel';
import { styles } from './ReminderTimePage.styles';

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
        alwaysBounceVertical={false}
      >
        <OnboardingHeader
          title={content.title}
          subtitle={copy.reminderTime.subtitle}
          language={language}
          back={{ label: copy.common.back, onPress: controller.back }}
        />

        <View style={styles.body}>
          <TimeReadout
            tone={period === 'evening' ? 'night' : 'day'}
            label={content.label}
            language={language}
            scale={scale}
            displayProps={controller.displayProps}
          />

          <TimeWheel
            hour={controller.hour}
            minute={controller.minute}
            tone={period === 'evening' ? 'cool' : 'warm'}
            language={language}
            labels={{
              hour: copy.reminderTime.hour,
              minute: copy.reminderTime.minute,
              hint: copy.reminderTime.wheelHint,
            }}
            scale={scale}
            reduceMotion={controller.reduceMotion}
          />

          <InfoNotice language={language} title={content.noticeTitle} body={content.noticeBody} />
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

export default function ReminderTimePage() {
  const { period } = useLocalSearchParams<{ period?: string | string[] }>();

  if (period !== 'morning' && period !== 'evening') {
    return <Redirect href={onboardingRoutes.reminder} />;
  }

  // 时段变化时创建新编辑会话，未保存的选择不能跨时段复用。
  return <ReminderTimeEditor key={period} period={period} />;
}
