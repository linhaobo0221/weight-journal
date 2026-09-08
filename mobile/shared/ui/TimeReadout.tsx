import type { ComponentProps } from 'react';
import { View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AnimatedReadout } from '@/shared/ui/AnimatedReadout';
import { AppText } from '@/shared/ui/AppText';
import { getTimeReadoutSize, styles } from './TimeReadout.styles';

type Props = Readonly<{
  tone: 'day' | 'night';
  language: AppLanguage;
  label: string;
  scale: number;
  displayProps: ComponentProps<typeof AnimatedReadout>['animatedProps'];
}>;

export function TimeReadout({ tone, language, label, scale, displayProps }: Props) {
  const evening = tone === 'night';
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

      <View
        style={styles.readout}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <AnimatedReadout
          animatedProps={displayProps}
          style={[styles.time, getTimeReadoutSize(scale), evening && styles.eveningTime]}
          testID="reminder-time-readout"
        />
      </View>
    </View>
  );
}
