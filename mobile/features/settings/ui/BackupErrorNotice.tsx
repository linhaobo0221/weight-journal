import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupErrorNotice.styles';

type Props = Readonly<{
  language: AppLanguage;
  active: boolean;
  title: string | null;
  message: string;
  action: string;
  onAction: () => void;
}>;

/** 相册错误的 Figma 条带、文案与动作按各自行高自然排布。 */
export function BackupErrorNotice({ language, active, title, message, action, onAction }: Props) {
  const feedback = useErrorMessageMotion(title, active);

  if (!feedback.displayMessage) {
    return null;
  }

  return (
    <Animated.View style={[styles.card, feedback.style]} testID="backup-error">
      <View style={styles.accent} />

      <View style={styles.titleSlot}>
        <AppText
          language={language}
          weight="bold"
          style={styles.title}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {feedback.displayMessage}
        </AppText>
      </View>

      <AppText language={language} style={styles.message}>
        {message}
      </AppText>

      <Pressable
        onPress={onAction}
        disabled={!active}
        accessibilityRole="button"
        accessibilityLabel={action}
        accessibilityState={{ disabled: !active }}
        hitSlop={11}
        style={({ pressed }) => [
          styles.action,
          pressed && styles.pressed,
          !active && styles.disabled,
        ]}
      >
        <AppText language={language} weight="bold" style={styles.actionText}>
          {action}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}
