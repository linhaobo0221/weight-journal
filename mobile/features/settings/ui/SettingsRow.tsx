import { Pressable, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SettingsRow.styles';

type Props = Readonly<{
  label: string;
  value: string;
  language: AppLanguage;
  valueLanguage?: AppLanguage;
  unavailableHint: string;
  testID: string;
  onPress?: () => void;
  disabled?: boolean;
  navigationIndicator?: 'chevron' | 'arrow';
}>;

/** 已接入的设置行提供真实编辑入口；其余行仍向读屏明确不可操作。 */
export function SettingsRow({
  label,
  value,
  language,
  valueLanguage,
  unavailableHint,
  testID,
  onPress,
  disabled = false,
  navigationIndicator = 'chevron',
}: Props) {
  const unavailable = onPress === undefined;
  const interactionDisabled = unavailable || disabled;

  return (
    <Pressable
      disabled={interactionDisabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}`.trim()}
      accessibilityHint={unavailable ? unavailableHint : undefined}
      accessibilityState={{ disabled: interactionDisabled }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      <View style={styles.labelSlot}>
        <AppText language={language} style={styles.label}>
          {label}
        </AppText>
      </View>

      <View
        style={styles.valueSlot}
        accessibilityElementsHidden={navigationIndicator === 'arrow'}
        importantForAccessibility={navigationIndicator === 'arrow' ? 'no-hide-descendants' : 'auto'}
      >
        <AppText language={valueLanguage ?? language} style={styles.value}>
          {navigationIndicator === 'arrow' ? '→' : value}
        </AppText>
      </View>

      {!unavailable && navigationIndicator === 'chevron' && (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.chevronSlot}
        >
          <AppText language={language} style={styles.chevron}>
            ›
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
