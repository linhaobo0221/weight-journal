import { View } from 'react-native';
import LoadingDot from '@/assets/trends/loading-dot.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TrendLoading.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['trends'];
};

/** The Figma loading state is static and lasts only for the actual read. */
export function TrendLoading({ language, copy }: Props) {
  return (
    <View
      style={styles.card}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={copy.loadingTitle}
      accessibilityHint={copy.loadingCaption}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
      testID="trends-loading"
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
            {copy.loadingTitle}
          </AppText>
        </View>
        <View style={styles.captionSlot}>
          <AppText language={language} style={styles.caption}>
            {copy.loadingCaption}
          </AppText>
        </View>
      </View>
    </View>
  );
}
