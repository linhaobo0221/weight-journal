import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from './AppText';
import { styles } from './InlineErrorNotice.styles';

type Props = {
  message: string | null;
  detail?: string;
  language: AppLanguage;
  active: boolean;
  retry?: { label: string; onPress: () => void; disabled: boolean };
  testID?: string;
};

/** Persistent, recoverable local-task feedback using Figma 106:1991 and M08. */
export function InlineErrorNotice({ message, detail, language, active, retry, testID }: Props) {
  const feedback = useErrorMessageMotion(message, active);

  if (!feedback.displayMessage) return null;

  return (
    <Animated.View style={[styles.notice, feedback.style]} testID={testID}>
      <View style={styles.copy}>
        <AppText
          language={language}
          weight="bold"
          style={styles.title}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {feedback.displayMessage}
        </AppText>

        {detail && (
          <AppText language={language} style={styles.detail}>
            {detail}
          </AppText>
        )}
      </View>

      {retry && (
        <Pressable
          onPress={retry.onPress}
          disabled={retry.disabled}
          accessibilityRole="button"
          accessibilityLabel={retry.label}
          accessibilityState={{ disabled: retry.disabled }}
          style={({ pressed }) => [
            styles.retry,
            pressed && styles.pressed,
            retry.disabled && styles.disabled,
          ]}
        >
          <AppText language={language} weight="bold" style={styles.retryText}>
            {retry.label}
          </AppText>
        </Pressable>
      )}
    </Animated.View>
  );
}
