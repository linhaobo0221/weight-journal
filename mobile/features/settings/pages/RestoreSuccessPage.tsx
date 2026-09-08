import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useBackupSuccessMotion } from '@/features/settings/hooks/useBackupSuccessMotion';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { BackupInfoRow } from '@/features/settings/ui/BackupInfoRow';
import { RestoreResultCards } from '@/features/settings/ui/RestoreResultCards';
import { RestoreScreen } from '@/features/settings/ui/RestoreScreen';
import { appRoutes } from '@/shared/constants/routes';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { formatWeight } from '@/shared/utils/weight';
import { styles } from './RestoreSuccessPage.styles';

export default function RestoreSuccessPage() {
  const controller = useRestorePageController();

  const { language, copy, active, flow, selectAgain } = controller;
  const text = copy.restoreBackup;

  const [summary] = useState(flow.state.summary);

  const motionStyle = useBackupSuccessMotion(active);

  useEffect(() => {
    if (active && !summary) {
      selectAgain();
    }
  }, [active, summary, selectAgain]);

  if (!summary) {
    return null;
  }

  const height = summary.heightCm === null ? text.runtime.unset : `${summary.heightCm} cm`;

  const goal =
    summary.goalWeightGrams === null
      ? text.runtime.unset
      : `${formatWeight(summary.goalWeightGrams, summary.weightUnit)} ${copy.unit.symbols[summary.weightUnit]}`;

  return (
    <RestoreScreen
      language={language}
      title={text.success.title}
      subtitle={text.success.subtitle}
      backLabel={copy.common.back}
      disabled={!active}
      onBack={() => controller.finish(appRoutes.dataPrivacy)}
      testID="restore-success-page"
      footer={
        <PrimaryButton
          language={language}
          label={text.success.home}
          onPress={() => controller.finish(appRoutes.today)}
          disabled={!active}
          testID="restore-success-home"
        />
      }
    >
      <Animated.View style={motionStyle}>
        <RestoreResultCards language={language} summary={summary} copy={text.success} />
      </Animated.View>

      <View style={styles.headingSlot}>
        <AppText language={language} weight="bold" style={styles.heading}>
          {text.success.settings}
        </AppText>
      </View>

      <View style={styles.settings}>
        <BackupInfoRow language={language} label={text.success.height} value={height} />
        <BackupInfoRow language={language} label={text.success.goal} value={goal} />
      </View>
    </RestoreScreen>
  );
}
