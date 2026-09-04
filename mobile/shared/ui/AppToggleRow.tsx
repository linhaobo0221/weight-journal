import { Pressable, Text, View } from 'react-native';

import ChevronRightBrandIcon from '@/assets/icons/chevron-right-brand.svg';
import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSwitch } from '@/shared/ui/AppSwitch';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './AppToggleRow.styles';

type AppToggleRowProps = {
  accessibilityHint?: string;
  accessibilityLabel: string;
  actionTestID?: string;
  detail: string;
  fonts: LocalizedFontFamilies;
  label: string;
  layout: 'compact' | 'inset';
  onPress: () => void;
  onValueChange: (value: boolean) => void;
  switchAccessibilityLabel: string;
  switchDisabled?: boolean;
  switchTestID?: string;
  value: boolean;
};

/** The detail action and switch are siblings: opening the editor never toggles the value. */
export function AppToggleRow({
  accessibilityHint,
  accessibilityLabel,
  actionTestID,
  detail,
  fonts,
  label,
  layout,
  onPress,
  onValueChange,
  switchAccessibilityLabel,
  switchDisabled = false,
  switchTestID,
  value,
}: AppToggleRowProps) {
  const inset = layout === 'inset';

  return (
    <View style={[styles.row, inset && styles.insetRow]}>
      <Pressable
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.action,
          inset && styles.insetAction,
          pressed && styles.pressed,
        ]}
        testID={actionTestID}
      >
        <ScriptAwareText
          fonts={fonts}
          numberOfLines={inset ? 1 : undefined}
          style={[styles.label, inset && styles.insetLabel]}
          weight={inset ? 'medium' : 'regular'}
        >
          {label}
        </ScriptAwareText>
        <View style={[styles.detailGroup, !inset && styles.compactDetailGroup]}>
          <Text style={[styles.detail, inset && styles.insetDetail]}>{detail}</Text>
          <ChevronRightBrandIcon aria-hidden height={9} width={5} />
        </View>
      </Pressable>
      <AppSwitch
        accessibilityLabel={switchAccessibilityLabel}
        disabled={switchDisabled}
        onValueChange={onValueChange}
        testID={switchTestID}
        value={value}
      />
    </View>
  );
}
