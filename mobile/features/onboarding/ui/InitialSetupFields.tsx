import { Pressable, Text, View } from 'react-native';

import TargetIcon from '@/assets/icons/icon-target.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSwitch } from '@/shared/ui/AppSwitch';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './InitialSetupFields.styles';

type InitialSetupFieldsProps = {
  eveningReminderEnabled: boolean;
  eveningReminderLabel: string;
  fonts: LocalizedFontFamilies;
  morningReminderEnabled: boolean;
  morningReminderLabel: string;
  onEveningReminderChange: (value: boolean) => void;
  onMorningReminderChange: (value: boolean) => void;
  onTargetWeightPress: () => void;
  reminderPreferenceLabel: string;
  targetWeightLabel: string;
  targetWeightValue: string;
};

export function InitialSetupFields({
  eveningReminderEnabled,
  eveningReminderLabel,
  fonts,
  morningReminderEnabled,
  morningReminderLabel,
  onEveningReminderChange,
  onMorningReminderChange,
  onTargetWeightPress,
  reminderPreferenceLabel,
  targetWeightLabel,
  targetWeightValue,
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
          <Text style={styles.targetValue}>{targetWeightValue}</Text>
          <Text style={[styles.chevron, { fontFamily: fonts.regular }]}>›</Text>
        </View>
      </Pressable>

      <View style={styles.reminderSection}>
        <ScriptAwareText fonts={fonts} style={styles.reminderTitle}>
          {reminderPreferenceLabel}
        </ScriptAwareText>

        <View style={styles.reminderRow}>
          <ScriptAwareText fonts={fonts} style={styles.reminderLabel}>
            {morningReminderLabel}
          </ScriptAwareText>
          <AppSwitch
            accessibilityLabel={morningReminderLabel}
            onValueChange={onMorningReminderChange}
            testID="initial-setup.morning-reminder.toggle"
            value={morningReminderEnabled}
          />
        </View>

        <View style={styles.reminderRow}>
          <ScriptAwareText fonts={fonts} style={styles.reminderLabel}>
            {eveningReminderLabel}
          </ScriptAwareText>
          <AppSwitch
            accessibilityLabel={eveningReminderLabel}
            onValueChange={onEveningReminderChange}
            testID="initial-setup.evening-reminder.toggle"
            value={eveningReminderEnabled}
          />
        </View>
      </View>
    </View>
  );
}
