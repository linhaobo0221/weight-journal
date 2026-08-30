import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTargetWeightPage } from '@/features/target-weight/hooks/useTargetWeightPage';
import { TargetWeightEditor } from '@/features/target-weight/ui/TargetWeightEditor';
import { TargetWeightFooter } from '@/features/target-weight/ui/TargetWeightFooter';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppBackHeader } from '@/shared/ui/AppBackHeader';

import { styles } from './TargetWeightPage.styles';

export default function TargetWeightPage() {
  const { fonts, t } = useAppTranslation();
  const {
    handleAchievementDatePress,
    handleBackPress,
    handleDecimalPress,
    handleDeletePress,
    handleDigitPress,
    handleSavePress,
    targetWeight,
  } = useTargetWeightPage();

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
          currentWeightValue={t('targetWeight.currentWeightValue')}
          decimalAccessibilityLabel={t('targetWeight.decimalKey')}
          deleteAccessibilityLabel={t('targetWeight.deleteKey')}
          fonts={fonts}
          helperText={t('targetWeight.helperText')}
          onAchievementDatePress={handleAchievementDatePress}
          onDecimalPress={handleDecimalPress}
          onDeletePress={handleDeletePress}
          onDigitPress={handleDigitPress}
          targetWeight={targetWeight}
          unit={t('targetWeight.unit')}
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
