import { Pressable, View } from 'react-native';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { HorizonArtwork } from '@/shared/ui/HorizonArtwork';
import type { WeightPeriodReadout } from '../model/recordPresentation';
import type { RecordPeriod } from '../model/weightRecord';
import { styles } from './WeightPairCard.styles';

type Props = {
  language: AppLanguage;
  unit: string;
  periods: Record<RecordPeriod, WeightPeriodReadout>;
  disabled: boolean;
  onRecord: (period: RecordPeriod) => void;
  testID: string;
};

/** All four states use the same static horizon; committed readouts update immediately. */
export function WeightPairCard({ language, unit, periods, disabled, onRecord, testID }: Props) {
  return (
    <View style={styles.card} testID={`${testID}-weight-card`}>
      <HorizonArtwork />

      {(['morning', 'evening'] as const).map((period) => {
        const evening = period === 'evening';
        const Icon = evening ? MoonIcon : SunIcon;
        const value = periods[period];
        const action = value.action;

        return (
          <Pressable
            key={period}
            style={({ pressed }) => [styles.period, pressed && styles.pressed]}
            disabled={disabled}
            onPress={() => onRecord(period)}
            accessibilityRole="button"
            accessibilityLabel={`${value.label} · ${value.value} ${unit} · ${action}`}
            accessibilityState={{ disabled }}
            testID={`${testID}-${period}-record`}
          >
            <View style={styles.heading}>
              <View style={styles.labelRow}>
                <View style={styles.icon} accessibilityElementsHidden>
                  <Icon width={20} height={20} />
                </View>

                <View style={styles.labelSlot}>
                  <AppText
                    language={language}
                    weight="medium"
                    style={[
                      styles.label,
                      evening && styles.eveningLabel,
                      evening && styles.eveningText,
                    ]}
                  >
                    {value.label}
                  </AppText>
                </View>
              </View>

              <View style={styles.actionSlot}>
                <AppText
                  language={language}
                  style={[
                    styles.action,
                    evening && styles.eveningLabel,
                    evening && styles.eveningMuted,
                  ]}
                >
                  {action}
                </AppText>
              </View>
            </View>

            <View style={styles.valueRow}>
              <View style={styles.valueSlot}>
                <AppText language="en" style={[styles.value, evening && styles.eveningText]}>
                  {value.value}
                </AppText>
              </View>

              <View style={styles.unitSlot}>
                <AppText language={language} style={[styles.unit, evening && styles.eveningMuted]}>
                  {unit}
                </AppText>
              </View>
            </View>

            <View style={styles.hintSlot}>
              <AppText
                language={language}
                style={[
                  styles.hint,
                  value.recorded && styles.recordedHint,
                  evening && styles.eveningMuted,
                ]}
              >
                {value.hint}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
