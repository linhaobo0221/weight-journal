import { type ReactNode, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import MoonIcon from '@/assets/onboarding/icon-moon.svg';
import SunIcon from '@/assets/onboarding/icon-sun.svg';
import type { RecordPeriod } from '@/features/records/model/weightRecord';
import { useErrorMessageMotion } from '@/shared/hooks/useErrorMessageMotion';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './WeightEntryReadout.styles';

type Props = {
  readonly language: AppLanguage;
  readonly period: RecordPeriod;
  readonly periodLabel: string;
  readonly date: string;
  readonly value: string;
  readonly unit: string;
  readonly previous: string;
  readonly hint: string;
  readonly invalid: boolean;
  readonly errorTitle: string;
  readonly errorRange: string;
  readonly active: boolean;
  readonly inputLabel: string;
  readonly saveNotice: ReactNode;
  readonly hasSaveError: boolean;
};

/** 只读文字完全由 NumericKeypad 控制，没有原生输入、焦点或光标。 */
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
  const readoutScroll = useRef<ScrollView>(null);

  const error = useErrorMessageMotion(invalid ? errorTitle : null, active);

  const Icon = period === 'morning' ? SunIcon : MoonIcon;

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

      <ScrollView
        ref={readoutScroll}
        horizontal
        alwaysBounceHorizontal={false}
        contentInsetAdjustmentBehavior="never"
        style={styles.valueViewport}
        contentContainerStyle={styles.valueRow}
        onContentSizeChange={() => readoutScroll.current?.scrollToEnd({ animated: false })}
        testID="weight-entry-readout-scroll"
      >
        <AppText
          language="en"
          selectable={false}
          numberOfLines={1}
          accessibilityLabel={`${inputLabel}: ${value || '—'} ${unit}`}
          accessibilityHint={hint}
          style={[styles.value, invalid && styles.invalidText]}
          testID="weight-entry-value"
        >
          {value || '—'}
        </AppText>

        <AppText language={language} style={styles.unit}>
          {unit}
        </AppText>
      </ScrollView>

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
