import { Pressable } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RestoreTextAction.styles';

type Props = Readonly<{
  language: AppLanguage;
  label: string;
  onPress: () => void;
  disabled: boolean;
  cancel?: boolean;
}>;

export function RestoreTextAction({ language, label, onPress, disabled, cancel = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      hitSlop={{ top: 9, bottom: 9 }}
      style={[styles.action, cancel && styles.cancelSlot]}
    >
      {({ pressed }) => (
        <AppText
          language={language}
          weight={cancel ? 'regular' : 'medium'}
          style={[styles.text, cancel && styles.cancelText, pressed && styles.pressed]}
        >
          {label}
        </AppText>
      )}
    </Pressable>
  );
}
