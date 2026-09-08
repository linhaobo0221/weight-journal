import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SetupOption.styles';

type Props = {
  label: string;
  textLanguage: AppLanguage;
  language: AppLanguage;
  selected: boolean;
  onPress: () => void;
  testID: string;
};

/** Shared onboarding radio row; labels keep their own language for font selection. */
export function SetupOption({ label, textLanguage, language, selected, onPress, testID }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.option, selected && styles.selected]}
      testID={testID}
    >
      <View pointerEvents="none" style={[styles.outline, selected && styles.selectedOutline]} />

      <View style={styles.labelBox}>
        <AppText language={textLanguage} weight="medium" style={styles.label}>
          {label}
        </AppText>
      </View>

      <View
        style={styles.indicatorBox}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <AppText
          language={language}
          style={[styles.indicator, selected && styles.selectedIndicator]}
        >
          {selected ? '✓' : '○'}
        </AppText>
      </View>
    </Pressable>
  );
}
