import { Pressable, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import TargetIcon from '@/assets/icons/icon-target.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSettingLinkRow } from '@/shared/ui/AppSettingLinkRow';
import { AppToggleRow } from '@/shared/ui/AppToggleRow';
import { HeightSettingRow } from '@/shared/ui/HeightSettingRow';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './InitialSetupFields.styles';

type InitialSetupFieldsProps = {
  heightLabel: string;
  heightPrivacy: string;
  heightValue: string;
  onHeightPress: () => void;
  eveningReminderEnabled: boolean;
  eveningReminderLabel: string;
  eveningReminderTime: string;
  fonts: LocalizedFontFamilies;
  morningReminderEnabled: boolean;
  morningReminderLabel: string;
  morningReminderTime: string;
  onEveningReminderChange: (value: boolean) => void;
  onEveningReminderTimePress: () => void;
  onMorningReminderChange: (value: boolean) => void;
  onMorningReminderTimePress: () => void;
  onTargetWeightPress: () => void;
  onWeightUnitPress: () => void;
  reminderPreferenceLabel: string;
  reminderTimeActionLabel: string;
  targetWeightLabel: string;
  targetWeightValue: string;
  weightUnitActionLabel: string;
  weightUnitLabel: string;
  weightUnitValue: string;
};

export function InitialSetupFields({
  heightLabel,
  heightPrivacy,
  heightValue,
  onHeightPress,
  eveningReminderEnabled,
  eveningReminderLabel,
  eveningReminderTime,
  fonts,
  morningReminderEnabled,
  morningReminderLabel,
  morningReminderTime,
  onEveningReminderChange,
  onEveningReminderTimePress,
  onMorningReminderChange,
  onMorningReminderTimePress,
  onTargetWeightPress,
  onWeightUnitPress,
  reminderPreferenceLabel,
  reminderTimeActionLabel,
  targetWeightLabel,
  targetWeightValue,
  weightUnitActionLabel,
  weightUnitLabel,
  weightUnitValue,
}: InitialSetupFieldsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel={`${targetWeightLabel}: ${targetWeightValue}`}
        accessibilityRole="button"
        onPress={onTargetWeightPress}
        style={({ pressed }) => [styles.targetRow, pressed && styles.rowPressed]}
        testID="initial-setup.target-weight.open"
      >
        <View style={styles.targetLabelGroup}>
          <TargetIcon height={24} width={24} />
          <ScriptAwareText fonts={fonts} style={styles.targetLabel} weight="medium">
            {targetWeightLabel}
          </ScriptAwareText>
        </View>
        <View style={styles.targetValueGroup}>
          <ScriptAwareText fonts={fonts} style={styles.targetValue} weight="medium">
            {targetWeightValue}
          </ScriptAwareText>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </Pressable>

      <HeightSettingRow
        fonts={fonts}
        label={heightLabel}
        onPress={onHeightPress}
        privacy={heightPrivacy}
        testID="initial-setup.height.open"
        value={heightValue}
        variant="setup"
      />

      <AppSettingLinkRow
        accessibilityHint={weightUnitActionLabel}
        accessibilityLabel={`${weightUnitLabel}: ${weightUnitValue}`}
        fonts={fonts}
        label={weightUnitLabel}
        layout="inline"
        onPress={onWeightUnitPress}
        testID="initial-setup.weight-unit.open"
        value={weightUnitValue}
      />

      <View style={styles.reminderSection}>
        <ScriptAwareText fonts={fonts} style={styles.reminderTitle}>
          {reminderPreferenceLabel}
        </ScriptAwareText>

        <AppToggleRow
          accessibilityHint={reminderTimeActionLabel}
          accessibilityLabel={`${morningReminderLabel}, ${morningReminderTime}`}
          actionTestID="initial-setup.morning-reminder.time.open"
          detail={morningReminderTime}
          fonts={fonts}
          label={morningReminderLabel}
          layout="compact"
          onValueChange={onMorningReminderChange}
          onPress={onMorningReminderTimePress}
          switchAccessibilityLabel={morningReminderLabel}
          switchTestID="initial-setup.morning-reminder.toggle"
          value={morningReminderEnabled}
        />

        <AppToggleRow
          accessibilityHint={reminderTimeActionLabel}
          accessibilityLabel={`${eveningReminderLabel}, ${eveningReminderTime}`}
          actionTestID="initial-setup.evening-reminder.time.open"
          detail={eveningReminderTime}
          fonts={fonts}
          label={eveningReminderLabel}
          layout="compact"
          onValueChange={onEveningReminderChange}
          onPress={onEveningReminderTimePress}
          switchAccessibilityLabel={eveningReminderLabel}
          switchTestID="initial-setup.evening-reminder.toggle"
          value={eveningReminderEnabled}
        />
      </View>
    </View>
  );
}
