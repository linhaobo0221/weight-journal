import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTargetWeightPage } from '@/features/target-weight/hooks/useTargetWeightPage';
import { TargetWeightEditor } from '@/features/target-weight/ui/TargetWeightEditor';
import { TargetWeightFooter } from '@/features/target-weight/ui/TargetWeightFooter';
import type { AppSettings } from '@/infra/app-data/appDataTypes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useLatestWeightRecordQuery } from '@/shared/hooks/app-data/useLatestWeightRecordQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppDataLoadingView } from '@/shared/ui/AppDataLoadingView';
import {
  formatWeightWithUnit,
  getEffectiveWeightUnit,
  getWeightUnitSymbol,
} from '@/shared/utils/weightUnits';

import { styles } from './TargetWeightPage.styles';

export default function TargetWeightPage() {
  const settingsQuery = useAppSettingsQuery();
  const latestWeightQuery = useLatestWeightRecordQuery();

  if (settingsQuery.error || latestWeightQuery.error) {
    return (
      <AppDataErrorView
        languagePreference={settingsQuery.data?.languagePreference}
        onRetry={() => {
          settingsQuery.reload();
          latestWeightQuery.reload();
        }}
        variant="screen"
      />
    );
  }

  if (!settingsQuery.data || latestWeightQuery.isLoading) {
    return (
      <AppDataLoadingView
        languagePreference={settingsQuery.data?.languagePreference}
        variant="screen"
      />
    );
  }

  return (
    <TargetWeightEditorPage
      languagePreference={settingsQuery.data.languagePreference}
      currentWeight={latestWeightQuery.data?.weight ?? null}
      initialTargetWeight={settingsQuery.data.targetWeight}
      storedWeightUnit={settingsQuery.data.weightUnit}
    />
  );
}

type TargetWeightEditorPageProps = {
  languagePreference: AppSettings['languagePreference'];
  currentWeight: string | null;
  initialTargetWeight: string | null;
  storedWeightUnit: AppSettings['weightUnit'];
};

function TargetWeightEditorPage({
  languagePreference,
  currentWeight,
  initialTargetWeight,
  storedWeightUnit,
}: TargetWeightEditorPageProps) {
  const { fonts, locale, t } = useAppTranslation(languagePreference);
  const weightUnit = getEffectiveWeightUnit(storedWeightUnit, locale);
  const {
    canSave,
    handleBackPress,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    isSaving,
    saveError,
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
          currentWeightText={
            currentWeight === null
              ? t('targetWeight.noCurrentWeight')
              : `${t('targetWeight.currentWeightLabel')}${formatWeightWithUnit(
                  currentWeight,
                  weightUnit,
                )}`
          }
          decimalAccessibilityLabel={t('targetWeight.decimalKey')}
          deleteAccessibilityLabel={t('targetWeight.deleteKey')}
          fonts={fonts}
          helperText={t('targetWeight.helperText')}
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
        disabled={!canSave || isSaving}
        fonts={fonts}
        label={t('targetWeight.save')}
        onPress={handleSavePress}
        saveErrorMessage={saveError ? t('common.saveFailed') : null}
      />
    </SafeAreaView>
  );
}
