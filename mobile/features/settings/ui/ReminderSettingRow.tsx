import { Pressable, Text, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSwitch } from '@/shared/ui/AppSwitch';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './ReminderSettingRow.styles';

type ReminderSettingRowProps = {
  enabled: boolean;
  enabledStateLabel: string;
  fonts: LocalizedFontFamilies;
  label: string;
  onEnabledChange: (enabled: boolean) => void;
  onTimePress: () => void;
  setTimeLabel: string;
  switchDisabled?: boolean;
  testIDPrefix: string;
  time: string;
};

export function ReminderSettingRow({
  enabled,
  enabledStateLabel,
  fonts,
  label,
  onEnabledChange,
  onTimePress,
  setTimeLabel,
  switchDisabled = false,
  testIDPrefix,
  time,
}: ReminderSettingRowProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel={`${label}, ${time}, ${setTimeLabel}`}
        accessibilityRole="button"
        onPress={onTimePress}
        style={({ pressed }) => [styles.timeAction, pressed && styles.timeActionPressed]}
        testID={`${testIDPrefix}.time.open`}
      >
        <ScriptAwareText fonts={fonts} numberOfLines={1} style={styles.label} weight="medium">
          {label}
        </ScriptAwareText>
        <View style={styles.timeValueGroup}>
          <Text style={styles.time}>{time}</Text>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </Pressable>
      <AppSwitch
        accessibilityLabel={`${label}, ${enabledStateLabel}`}
        disabled={switchDisabled}
        onValueChange={onEnabledChange}
        testID={`${testIDPrefix}.toggle`}
        value={enabled}
      />
    </View>
  );
}
