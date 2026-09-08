import { useEffect } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useRestorePageController } from '@/features/settings/hooks/useRestorePageController';
import { BackupProgressStep } from '@/features/settings/ui/BackupProgressStep';
import { RestoreHero } from '@/features/settings/ui/RestoreHero';
import { RestoreNotice } from '@/features/settings/ui/RestoreNotice';
import { RestoreScreen } from '@/features/settings/ui/RestoreScreen';
import { RestoreSelectedImage } from '@/features/settings/ui/RestoreSelectedImage';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import { AppText } from '@/shared/ui/AppText';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './RestoreInvalidPage.styles';

export default function RestoreInvalidPage() {
  const controller = useRestorePageController();

  const { language, copy, active, flow, selectAgain } = controller;
  const text = copy.restoreBackup;
  const uri = flow.state.imageUri;
  const invalid = uri ? text.invalidPreview : text.invalid;

  const error = useErrorMessageMotion(invalid.title, active);

  useEffect(() => {
    if (active && flow.state.phase === 'idle') {
      selectAgain();
    }
  }, [active, flow.state.phase, selectAgain]);

  return (
    <RestoreScreen
      language={language}
      title={text.title}
      subtitle={invalid.subtitle}
      backLabel={copy.common.back}
      disabled={!active}
      onBack={selectAgain}
      testID="restore-invalid-page"
      footer={
        <PrimaryButton
          language={language}
          label={invalid.choose}
          onPress={selectAgain}
          disabled={!active}
        />
      }
    >
      {uri ? (
        <>
          <RestoreSelectedImage
            uri={uri}
            label={text.runtime.selectedImage}
            onError={flow.session.invalidateImage}
          />

          <Animated.View
            style={error.style}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <RestoreNotice
              language={language}
              title={text.invalidPreview.title}
              message={text.invalidPreview.message}
              variant="error"
            />
          </Animated.View>

          <View style={styles.headingSlot}>
            <AppText language={language} weight="bold" style={styles.heading}>
              {text.invalidPreview.heading}
            </AppText>
          </View>
        </>
      ) : (
        <>
          <Animated.View
            style={error.style}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <RestoreHero
              language={language}
              title={text.invalid.heroTitle}
              caption={text.invalid.title}
              invalid
            />
          </Animated.View>

          <AppText language={language} style={styles.explanation}>
            {text.invalid.message}
          </AppText>
        </>
      )}

      <View style={styles.steps}>
        {[invalid.first, invalid.second].map((step, index) => (
          <BackupProgressStep
            key={step.label}
            language={language}
            index={String(index + 1).padStart(2, '0')}
            label={step.label}
            messages={{ pending: step.message, processing: step.message, complete: step.message }}
            status="pending"
            active={false}
          />
        ))}
      </View>
    </RestoreScreen>
  );
}
