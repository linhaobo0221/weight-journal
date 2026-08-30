import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useInitialSetupPage } from '@/features/onboarding/hooks/useInitialSetupPage';
import { InitialSetupFields } from '@/features/onboarding/ui/InitialSetupFields';
import { InitialSetupFooter } from '@/features/onboarding/ui/InitialSetupFooter';
import { InitialSetupHeader } from '@/features/onboarding/ui/InitialSetupHeader';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';

import { styles } from './InitialSetupPage.styles';

export default function InitialSetupPage() {
  const { fonts, t } = useAppTranslation();
  const {
    eveningReminderEnabled,
    handleStartRecordingPress,
    handleTargetWeightPress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight,
  } = useInitialSetupPage();

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        directionalLockEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        <InitialSetupHeader
          brandName={t('initialSetup.brandName')}
          description={t('initialSetup.description')}
          fonts={fonts}
          headline={t('initialSetup.headline')}
        />
        <InitialSetupFields
          eveningReminderEnabled={eveningReminderEnabled}
          eveningReminderLabel={t('initialSetup.eveningReminder')}
          fonts={fonts}
          morningReminderEnabled={morningReminderEnabled}
          morningReminderLabel={t('initialSetup.morningReminder')}
          onEveningReminderChange={setEveningReminderEnabled}
          onMorningReminderChange={setMorningReminderEnabled}
          onTargetWeightPress={handleTargetWeightPress}
          reminderPreferenceLabel={t('initialSetup.reminderPreference')}
          targetWeightLabel={t('initialSetup.targetWeight')}
          targetWeightValue={`${targetWeight} ${t('targetWeight.unit')}`}
        />
      </ScrollView>

      <InitialSetupFooter
        caption={t('initialSetup.dataSafety')}
        fonts={fonts}
        label={t('initialSetup.startRecording')}
        onPress={handleStartRecordingPress}
      />
    </SafeAreaView>
  );
}
