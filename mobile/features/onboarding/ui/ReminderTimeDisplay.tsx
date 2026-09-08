import { useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { useReminderTimeController } from '@/features/onboarding/hooks/useReminderTimeController';
import type { ReminderPeriod } from '@/features/settings';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getTimeReadoutSize, styles } from './ReminderTimeDisplay.styles';

type Props = {
  period: ReminderPeriod;
  language: AppLanguage;
  label: string;
  scale: number;
  displayProps: ReturnType<typeof useReminderTimeController>['displayProps'];
};

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export function ReminderTimeDisplay({ period, language, label, scale, displayProps }: Props) {
  const [width, setWidth] = useState(0);

  const evening = period === 'evening';
  const Icon = evening ? MoonIcon : SunIcon;

  return (
    <View style={[styles.card, evening && styles.evening]}>
      <View style={styles.heading}>
        <View style={styles.iconSlot}>
          <Icon width={20} height={20} style={styles.icon} accessible={false} />
        </View>

        <AppText language={language} style={[styles.label, evening && styles.eveningLabel]}>
          {label}
        </AppText>
      </View>

      <View style={styles.readout} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <AnimatedTextInput
          animatedProps={displayProps}
          editable={false}
          focusable={false}
          showSoftInputOnFocus={false}
          contextMenuHidden
          caretHidden
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          allowFontScaling={false}
          underlineColorAndroid="transparent"
          style={[styles.time, getTimeReadoutSize(scale, width), evening && styles.eveningTime]}
          testID="reminder-time-readout"
        />
      </View>
    </View>
  );
}
