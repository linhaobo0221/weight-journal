import { Pressable, Text, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import TargetIcon from '@/assets/icons/icon-target.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSwitch } from '@/shared/ui/AppSwitch';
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

type ReminderPreferenceRowProps = {
  enabled: boolean;
  fonts: LocalizedFontFamilies;
  label: string;
  onEnabledChange: (value: boolean) => void;
  onTimePress: () => void;
  testIDPrefix: string;
  time: string;
  timeActionLabel: string;
};

function ReminderPreferenceRow({
  enabled,
  fonts,
  label,
  onEnabledChange,
  onTimePress,
  testIDPrefix,
  time,
  timeActionLabel,
}: ReminderPreferenceRowProps) {
  return (
    <View style={styles.reminderRow}>
      <Pressable
        accessibilityHint={timeActionLabel}
        accessibilityLabel={`${label}, ${time}`}
        accessibilityRole="button"
        onPress={onTimePress}
        style={({ pressed }) => [styles.reminderAction, pressed && styles.rowPressed]}
        testID={`${testIDPrefix}.time.open`}
      >
        <ScriptAwareText fonts={fonts} style={styles.reminderLabel}>
          {label}
        </ScriptAwareText>
        <View style={styles.reminderTimeValueGroup}>
          <Text style={styles.reminderTime}>{time}</Text>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </Pressable>
      <AppSwitch
        accessibilityLabel={label}
        onValueChange={onEnabledChange}
        testID={`${testIDPrefix}.toggle`}
        value={enabled}
      />
    </View>
  );
}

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

      <Pressable
        accessibilityHint={weightUnitActionLabel}
        accessibilityLabel={`${weightUnitLabel}: ${weightUnitValue}`}
        accessibilityRole="button"
        onPress={onWeightUnitPress}
        style={({ pressed }) => [styles.unitRow, pressed && styles.rowPressed]}
        testID="initial-setup.weight-unit.open"
      >
        <ScriptAwareText fonts={fonts} style={styles.unitLabel} weight="medium">
          {weightUnitLabel}
        </ScriptAwareText>
        <View style={styles.unitValueGroup}>
          <ScriptAwareText fonts={fonts} style={styles.unitValue}>
            {weightUnitValue}
          </ScriptAwareText>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </Pressable>

      <View style={styles.reminderSection}>
        <ScriptAwareText fonts={fonts} style={styles.reminderTitle}>
          {reminderPreferenceLabel}
        </ScriptAwareText>

        <ReminderPreferenceRow
          enabled={morningReminderEnabled}
          fonts={fonts}
          label={morningReminderLabel}
          onEnabledChange={onMorningReminderChange}
          onTimePress={onMorningReminderTimePress}
          testIDPrefix="initial-setup.morning-reminder"
          time={morningReminderTime}
          timeActionLabel={reminderTimeActionLabel}
        />

        <ReminderPreferenceRow
          enabled={eveningReminderEnabled}
          fonts={fonts}
          label={eveningReminderLabel}
          onEnabledChange={onEveningReminderChange}
          onTimePress={onEveningReminderTimePress}
          testIDPrefix="initial-setup.evening-reminder"
          time={eveningReminderTime}
          timeActionLabel={reminderTimeActionLabel}
        />
      </View>
    </View>
  );
}
