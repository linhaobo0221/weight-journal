import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './RadioOption.styles';

type Props = {
  readonly label: string;
  readonly textLanguage: AppLanguage;
  readonly language: AppLanguage;
  readonly selected: boolean;
  readonly disabled?: boolean;
  readonly busy?: boolean;
  readonly onPress: () => void;
  readonly testID: string;
};

/** 引导与设置共用单选外观；提交时点和可选项仍由各自业务决定。 */
export function RadioOption({
  label,
  textLanguage,
  language,
  selected,
  disabled = false,
  busy = false,
  onPress,
  testID,
}: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.selected,
        pressed && !disabled && styles.pressed,
      ]}
      testID={testID}
    >
      <View pointerEvents="none" style={[styles.outline, selected && styles.selectedOutline]} />

      <View style={styles.content}>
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
      </View>
    </Pressable>
  );
}
