import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { RecordPeriod } from '@/features/records/model/weightRecord';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './WeightEntryReadout.styles';

type Props = {
  language: AppLanguage;
  period: RecordPeriod;
  periodLabel: string;
  date: string;
  value: string;
  unit: string;
  previous: string;
  hint: string;
  invalid: boolean;
  errorTitle: string;
  errorRange: string;
  active: boolean;
  inputLabel: string;
  saveNotice: ReactNode;
  hasSaveError: boolean;
};

/** Read-only text controlled exclusively by NumericKeypad, with no input, focus or caret. */
export function WeightEntryReadout({
  language,
  period,
  periodLabel,
  date,
  value,
  unit,
  previous,
  hint,
  invalid,
  errorTitle,
  errorRange,
  active,
  inputLabel,
  saveNotice,
  hasSaveError,
}: Props) {
  const error = useErrorMessageMotion(invalid ? errorTitle : null, active);
  const Icon = period === 'morning' ? SunIcon : MoonIcon;
  const longInvalidValue = invalid && value.length === 5;
  return (
    <View style={styles.readout}>
      <View style={styles.period}>
        <View style={styles.icon}>
          <Icon width={20} height={20} accessible={false} />
        </View>
        <View style={styles.periodLabel}>
          <AppText language={language} style={styles.periodText}>
            {periodLabel}
          </AppText>
        </View>
      </View>
      <View style={styles.dateSlot}>
        <AppText language={language} style={styles.date}>
          {date}
        </AppText>
      </View>
      <View style={[styles.valueRow, period === 'evening' && styles.eveningValueRow]}>
        <View
          style={[
            styles.valueSlot,
            (period === 'evening' || longInvalidValue) && styles.wideValueSlot,
          ]}
        >
          <AppText
            language="en"
            selectable={false}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
            maxFontSizeMultiplier={1.5}
            accessibilityLabel={`${inputLabel}: ${value || '—'} ${unit}`}
            accessibilityHint={hint}
            style={[
              styles.value,
              longInvalidValue && styles.longInvalidValue,
              invalid && styles.invalidText,
            ]}
            testID="weight-entry-value"
          >
            {value || '—'}
          </AppText>
        </View>
        <View style={styles.unitSlot}>
          <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.unit}>
            {unit}
          </AppText>
        </View>
      </View>
      {error.displayMessage ? (
        <>
          <Animated.View style={[styles.previous, styles.errorBackground, error.style]}>
            <View style={styles.previousTextSlot}>
              <AppText
                language={language}
                style={[styles.previousText, styles.invalidText]}
                accessibilityRole="alert"
              >
                {error.displayMessage}
              </AppText>
            </View>
          </Animated.View>
          <Animated.View style={[styles.hintSlot, error.style]}>
            <AppText language={language} style={[styles.hint, styles.error]}>
              {errorRange}
            </AppText>
          </Animated.View>
        </>
      ) : (
        <>
          <View style={styles.previous}>
            <View style={styles.previousTextSlot}>
              <AppText language={language} style={styles.previousText}>
                {previous}
              </AppText>
            </View>
          </View>
          {!hasSaveError && (
            <View style={styles.hintSlot}>
              <AppText language={language} style={styles.hint}>
                {hint}
              </AppText>
            </View>
          )}
        </>
      )}
      <View style={styles.notice}>{saveNotice}</View>
    </View>
  );
}
