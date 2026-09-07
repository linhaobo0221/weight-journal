import type { ReactNode, RefObject } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { RecordPeriod } from '@/features/records/model/weightRecord';
import { colors, spacing } from '@/shared/constants/designTokens';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { getReadoutTypography, styles } from './WeightEntryReadout.styles';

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
  editable: boolean;
  inputLabel: string;
  inputRef: RefObject<TextInput | null>;
  onChangeText: (text: string) => void;
  saveNotice: ReactNode;
  hasSaveError: boolean;
};

/** Real native input/caret with the shared custom keypad; no native soft keyboard or fake cursor. */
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
  editable,
  inputLabel,
  inputRef,
  onChangeText,
  saveNotice,
  hasSaveError,
}: Props) {
  const { width, fontScale } = useWindowDimensions();
  const typography = getReadoutTypography(value, width - spacing.page * 2, fontScale, invalid);
  const error = useErrorMessageMotion(invalid ? errorTitle : null, active);
  const Icon = period === 'morning' ? SunIcon : MoonIcon;
  return (
    <View style={styles.readout}>
      <View style={styles.period}>
        <View style={styles.icon}>
          <Icon width={20} height={20} accessible={false} />
        </View>
        <AppText language={language} style={styles.periodText}>
          {periodLabel}
        </AppText>
      </View>
      <AppText language={language} style={styles.date}>
        {date}
      </AppText>
      <View style={styles.valueRow}>
        <View style={styles.inputBox}>
          <AppText
            language="en"
            allowFontScaling={false}
            style={[typography, styles.measure]}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {value || '—'}
          </AppText>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            editable={editable}
            showSoftInputOnFocus={false}
            keyboardType="decimal-pad"
            autoComplete="off"
            autoCorrect={false}
            spellCheck={false}
            contextMenuHidden
            selectTextOnFocus={false}
            allowFontScaling={false}
            maxLength={5}
            placeholder="—"
            placeholderTextColor={colors.ink}
            cursorColor={colors.action}
            selectionColor={colors.action}
            selection={{ start: value.length, end: value.length }}
            onSelectionChange={({ nativeEvent }) => {
              if (
                nativeEvent.selection.start !== value.length ||
                nativeEvent.selection.end !== value.length
              ) {
                inputRef.current?.setNativeProps({
                  selection: { start: value.length, end: value.length },
                });
              }
            }}
            accessibilityLabel={`${inputLabel} (${unit})`}
            accessibilityHint={hint}
            accessibilityState={{ disabled: !editable }}
            style={[styles.input, typography, invalid && styles.error]}
            testID="weight-entry-input"
          />
        </View>
        <AppText language={language} maxFontSizeMultiplier={1.5} style={styles.unit}>
          {unit}
        </AppText>
      </View>
      {error.displayMessage ? (
        <>
          <Animated.View style={[styles.previous, styles.errorBackground, error.style]}>
            <AppText
              language={language}
              style={[styles.previousText, styles.error]}
              accessibilityRole="alert"
            >
              {error.displayMessage}
            </AppText>
          </Animated.View>
          <Animated.View style={error.style}>
            <AppText language={language} style={[styles.hint, styles.error]}>
              {errorRange}
            </AppText>
          </Animated.View>
        </>
      ) : (
        <>
          <View style={styles.previous}>
            <AppText language={language} style={styles.previousText}>
              {previous}
            </AppText>
          </View>
          {!hasSaveError && (
            <AppText language={language} style={styles.hint}>
              {hint}
            </AppText>
          )}
        </>
      )}
      <View style={styles.notice}>{saveNotice}</View>
    </View>
  );
}
