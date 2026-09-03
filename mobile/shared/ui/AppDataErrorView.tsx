import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppLanguagePreference } from '@/infra/app-data/appDataTypes';

import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppButton } from '@/shared/ui/AppButton';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppDataErrorView.styles';

type AppDataErrorViewProps = {
  languagePreference?: AppLanguagePreference;
  onRetry: () => void;
  variant: 'screen' | 'tab';
};

/** Recoverable first-load error shared by Repository-backed screens. */
export function AppDataErrorView({ languagePreference, onRetry, variant }: AppDataErrorViewProps) {
  const { fonts, t } = useAppTranslation(languagePreference);
  const content = (
    <View style={styles.content}>
      <View accessibilityRole="alert" style={styles.card}>
        <ScriptAwareText fonts={fonts} style={styles.message} weight="medium">
          {t('common.queryFailed')}
        </ScriptAwareText>
        <AppButton
          fonts={fonts}
          label={t('common.retry')}
          onPress={onRetry}
          testID="app-data-error.retry"
        />
      </View>
    </View>
  );

  if (variant === 'tab') {
    return <AppTabScene>{content}</AppTabScene>;
  }

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      {content}
    </SafeAreaView>
  );
}
