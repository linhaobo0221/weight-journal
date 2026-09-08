import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { RecordPeriod } from '@/features/records';
import { motion } from '@/shared/constants/motion';
import { useSelectionIndicator } from '@/shared/hooks/useSelectionIndicator';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { indicatorWidth, styles } from './CalendarPeriodControl.styles';

type Props = {
  period: RecordPeriod;
  language: AppLanguage;
  copy: Translations['calendar'];
  active: boolean;
  enabled: boolean;
  onSelect: (period: RecordPeriod) => void;
};

export function CalendarPeriodControl({
  period,
  language,
  copy,
  active,
  enabled,
  onSelect,
}: Props) {
  const [width, setWidth] = useState(0);

  const itemWidth = Math.max(0, (width - 8) / 2);

  const indicator = useSelectionIndicator({
    x: period === 'morning' ? 0 : itemWidth,
    width: itemWidth,
    active,
    durationMs: motion.M06.periodDuration,
    easing: motion.M06.easing,
  });

  return (
    <View
      style={styles.control}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          period === 'evening' && styles.evening,
          indicatorWidth(itemWidth),
          indicator,
        ]}
      />

      {(['morning', 'evening'] as const).map((key) => {
        const Icon = key === 'morning' ? SunIcon : MoonIcon;

        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={copy.period[key]}
            accessibilityState={{ selected: key === period, disabled: !enabled }}
            disabled={!enabled}
            onPress={() => onSelect(key)}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            testID={`calendar-${key}`}
          >
            <View
              style={styles.icon}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Icon width={20} height={20} />
            </View>

            <View style={styles.labelSlot}>
              <AppText
                language={language}
                weight="medium"
                style={[styles.label, key === period && styles.selected]}
              >
                {copy.period[key]}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
