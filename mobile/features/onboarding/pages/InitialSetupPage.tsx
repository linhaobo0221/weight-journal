import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useInitialSetupPage } from '@/features/onboarding/hooks/useInitialSetupPage';
import { InitialSetupFields } from '@/features/onboarding/ui/InitialSetupFields';
import { InitialSetupFooter } from '@/features/onboarding/ui/InitialSetupFooter';
import { InitialSetupHeader } from '@/features/onboarding/ui/InitialSetupHeader';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import {
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './InitialSetupPage.styles';

type InitialSetupPageProps = {
  initialSettings: AppSettings;
};

export default function InitialSetupPage({ initialSettings }: InitialSetupPageProps) {
  const { fonts, locale, t } = useAppTranslation(initialSettings.languagePreference);
  const {
    eveningReminderEnabled,
    handleEveningReminderTimePress,
    handleMorningReminderTimePress,
    handleStartRecordingPress,
    handleTargetWeightPress,
    handleWeightUnitPress,
    handleHeightPress,
    handleLanguagePress,
    morningReminderEnabled,
    setEveningReminderEnabled,
    setMorningReminderEnabled,
    targetWeight,
  } = useInitialSetupPage(initialSettings, locale);
  const weightUnit = getEffectiveWeightUnit(initialSettings.weightUnit, locale);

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
          languageLabel={t('appLanguage.entry')}
          onLanguagePress={handleLanguagePress}
          brandName={t('initialSetup.brandName')}
          description={t('initialSetup.description')}
          fonts={fonts}
          headline={t('initialSetup.headline')}
        />
        <InitialSetupFields
          heightLabel={t('height.optional')}
          heightPrivacy={t('height.privacy')}
          heightValue={
            initialSettings.heightCm === null
              ? t('targetWeight.unset')
              : `${initialSettings.heightCm} cm`
          }
          onHeightPress={handleHeightPress}
          eveningReminderEnabled={eveningReminderEnabled}
          eveningReminderLabel={t('initialSetup.eveningReminder')}
          eveningReminderTime={initialSettings.eveningReminderTime}
          fonts={fonts}
          morningReminderEnabled={morningReminderEnabled}
          morningReminderLabel={t('initialSetup.morningReminder')}
          morningReminderTime={initialSettings.morningReminderTime}
          onEveningReminderTimePress={handleEveningReminderTimePress}
          onEveningReminderChange={setEveningReminderEnabled}
          onMorningReminderTimePress={handleMorningReminderTimePress}
          onMorningReminderChange={setMorningReminderEnabled}
          onTargetWeightPress={handleTargetWeightPress}
          onWeightUnitPress={handleWeightUnitPress}
          reminderTimeActionLabel={t('initialSetup.changeReminderTime')}
          reminderPreferenceLabel={t('initialSetup.reminderPreference')}
          targetWeightLabel={t('initialSetup.targetWeight')}
          targetWeightValue={
            targetWeight === null
              ? t('targetWeight.unset')
              : formatWeightWithUnit(targetWeight, weightUnit)
          }
          weightUnitActionLabel={t('initialSetup.changeWeightUnit')}
          weightUnitLabel={t('initialSetup.weightUnit')}
          weightUnitValue={getWeightUnitSymbol(weightUnit)}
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
