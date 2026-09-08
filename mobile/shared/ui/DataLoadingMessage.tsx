import { View } from 'react-native';
import LoadingDot from '@/assets/shared/loading-dot.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './DataLoadingMessage.styles';

type Props = {
  language: AppLanguage;
  title: string;
  caption: string;
  testID?: string;
};

/** The Figma loading state is static and lasts only for the actual read. */
export function DataLoadingMessage({ language, title, caption, testID }: Props) {
  return (
    <View
      style={styles.message}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={title}
      accessibilityHint={caption}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      <View
        style={styles.dots}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <LoadingDot style={styles.firstDot} />
        <LoadingDot style={styles.secondDot} />
        <LoadingDot />
      </View>

      <View style={styles.copy}>
        <View style={styles.titleSlot}>
          <AppText language={language} weight="medium" style={styles.title}>
            {title}
          </AppText>
        </View>

        <View style={styles.captionSlot}>
          <AppText language={language} style={styles.caption}>
            {caption}
          </AppText>
        </View>
      </View>
    </View>
  );
}
