import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppLanguagePreference } from '@/infra/app-data/appDataTypes';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppTabScene } from '@/shared/ui/AppTabScene';
import { BrandMark } from '@/shared/ui/BrandMark';

import { styles } from './AppDataLoadingView.styles';

type AppDataLoadingViewProps = {
  languagePreference?: AppLanguagePreference;
  variant: 'screen' | 'tab';
};

/** Shared data-neutral placeholder used before a screen has its first complete snapshot. */
export function AppDataLoadingView({ languagePreference, variant }: AppDataLoadingViewProps) {
  const { t } = useAppTranslation(languagePreference);
  const loadingAccessibilityProps = {
    accessibilityLabel: t('common.loadingData'),
    accessibilityRole: 'progressbar' as const,
  };

  if (variant === 'tab') {
    return (
      <AppTabScene>
        <View {...loadingAccessibilityProps} style={styles.content} />
      </AppTabScene>
    );
  }

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <View {...loadingAccessibilityProps} style={styles.content}>
        <BrandMark size={96} />
      </View>
    </SafeAreaView>
  );
}
