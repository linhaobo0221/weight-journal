import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTargetWeightPage } from '@/features/target-weight/hooks/useTargetWeightPage';
import { TargetWeightEditor } from '@/features/target-weight/ui/TargetWeightEditor';
import { TargetWeightFooter } from '@/features/target-weight/ui/TargetWeightFooter';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import {
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './TargetWeightPage.styles';

export default function TargetWeightPage() {
  const settingsQuery = useAppSettingsQuery();

  if (settingsQuery.error) {
    throw settingsQuery.error;
  }

  if (!settingsQuery.data) {
    return <AppDataLoadingView variant="screen" />;
  }

  return (
    <TargetWeightEditorPage
      initialTargetWeight={settingsQuery.data.targetWeight}
      storedWeightUnit={settingsQuery.data.weightUnit}
    />
  );
}

type TargetWeightEditorPageProps = {
  initialTargetWeight: string;
  storedWeightUnit: AppSettings['weightUnit'];
};

function TargetWeightEditorPage({
  initialTargetWeight,
  storedWeightUnit,
}: TargetWeightEditorPageProps) {
  const { fonts, systemLanguageCode, t } = useAppTranslation();
  const weightUnit = getEffectiveWeightUnit(storedWeightUnit, systemLanguageCode);
  const {
    handleAchievementDatePress,
    handleBackPress,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    targetWeight,
  } = useTargetWeightPage(initialTargetWeight, weightUnit);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <AppBackHeader
        accessibilityLabel={t('targetWeight.back')}
        fonts={fonts}
        onBackPress={handleBackPress}
        testID="target-weight.back"
        title={t('targetWeight.title')}
      />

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
        <TargetWeightEditor
          achievementDateLabel={t('targetWeight.achievementDate')}
          currentWeightLabel={t('targetWeight.currentWeightLabel')}
          currentWeightValue={formatWeightWithUnit(61.8, weightUnit)}
          decimalAccessibilityLabel={t('targetWeight.decimalKey')}
          deleteAccessibilityLabel={t('targetWeight.deleteKey')}
          fonts={fonts}
          helperText={t('targetWeight.helperText')}
          onAchievementDatePress={handleAchievementDatePress}
          onDecimalPress={handleDecimalPress}
          onDeletePress={handleDeletePress}
          onDigitPress={handleDigitPress}
          targetWeight={targetWeight}
          unit={getWeightUnitSymbol(weightUnit)}
          unsetLabel={t('targetWeight.unset')}
        />
      </ScrollView>

      <TargetWeightFooter
        caption={t('targetWeight.guidance')}
        fonts={fonts}
        label={t('targetWeight.save')}
        onPress={handleSavePress}
      />
    </SafeAreaView>
  );
}
