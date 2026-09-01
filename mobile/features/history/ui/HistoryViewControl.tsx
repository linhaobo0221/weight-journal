import { Pressable, View } from 'react-native';

import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { ScriptAwareText } from '@/shared/ui/ScriptAwareText';

import { styles } from './HistoryViewControl.styles';

export type HistoryView = 'calendar' | 'list';

type HistoryViewControlProps = {
  calendarLabel: string;
  fonts: LocalizedFontFamilies;
  listLabel: string;
  onChange: (view: HistoryView) => void;
  value: HistoryView;
};

export function HistoryViewControl({
  calendarLabel,
  fonts,
  listLabel,
  onChange,
  value,
}: HistoryViewControlProps) {
  const options: readonly { label: string; value: HistoryView }[] = [
    { label: calendarLabel, value: 'calendar' },
    { label: listLabel, value: 'list' },
  ];

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {options.map((option) => {
        const selected = value === option.value;

        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ bottom: 4, top: 4 }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              pressed && styles.optionPressed,
            ]}
            testID={`history.view.${option.value}`}
          >
            <ScriptAwareText
              fonts={fonts}
              style={[styles.label, selected && styles.labelSelected]}
              weight={selected ? 'medium' : 'regular'}
            >
              {option.label}
            </ScriptAwareText>
          </Pressable>
        );
      })}
    </View>
  );
}
