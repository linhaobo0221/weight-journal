import { Pressable, View } from 'react-native';
import BackIcon from '@/assets/records/icon-back.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './WeightEntryHeader.styles';

type Props = {
  language: AppLanguage;
  title: string;
  unit: string;
  backLabel: string;
  disabled: boolean;
  onBack: () => void;
};

export function WeightEntryHeader({ language, title, unit, backLabel, disabled, onBack }: Props) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.back,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
        testID="weight-entry-back"
      >
        <BackIcon width={24} height={24} accessible={false} />
      </Pressable>

      <View style={styles.titleSlot}>
        <AppText
          language={language}
          weight="medium"
          style={styles.title}
          accessibilityRole="header"
        >
          {title}
        </AppText>
      </View>

      <View style={styles.unitSlot}>
        <AppText language={language} style={styles.unit}>
          {unit}
        </AppText>
      </View>
    </View>
  );
}
