import type { RefObject } from 'react';
import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { useHeightRuler } from '@/features/onboarding/hooks/useHeightRuler';
import { HeightRuler } from '@/features/onboarding/ui/HeightRuler';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { getNumberSize, styles } from './HeightPicker.styles';

type Props = {
  language: AppLanguage;
  copy: Translations['height'];
  inputRef: RefObject<TextInput | null>;
  text: string;
  editing: boolean;
  error: string | null;
  showInput: boolean;
  value: number;
  ruler: ReturnType<typeof useHeightRuler>;
  onEdit: () => void;
  onChangeText: (text: string) => void;
  onFinish: (refocusOnError?: boolean) => void;
  onAdjust: (direction: 1 | -1) => void;
};

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** Manual editing and the native animated readout share the same numeric geometry. */
export function HeightPicker({
  language,
  copy,
  inputRef,
  text,
  editing,
  error,
  showInput,
  value,
  ruler,
  onEdit,
  onChangeText,
  onFinish,
  onAdjust,
}: Props) {
  const { fontScale } = useWindowDimensions();
  const numberStyle = [styles.number, getNumberSize(fontScale)];
  return (
    <View style={styles.card} testID="height-picker">
      <View style={styles.heading}>
        <AppText language={language} style={styles.label}>
          {copy.label}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={editing ? copy.done : copy.edit}
          hitSlop={12}
          onPress={() => (editing ? onFinish() : onEdit())}
          style={styles.edit}
          testID="height-edit"
        >
          <AppText language={language} style={styles.editText}>
            {editing ? copy.done : copy.edit}
          </AppText>
        </Pressable>
      </View>
      <View style={styles.readout}>
        {showInput ? (
          <TextInput
            ref={inputRef}
            value={text}
            onFocus={onEdit}
            onChangeText={onChangeText}
            onBlur={() => onFinish(false)}
            onSubmitEditing={() => onFinish()}
            accessibilityLabel={`${copy.label} (${copy.unit})`}
            accessibilityLanguage={language}
            accessibilityHint={error ?? undefined}
            inputMode="numeric"
            keyboardType="number-pad"
            returnKeyType="done"
            submitBehavior="submit"
            selectTextOnFocus
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            maxLength={12}
            maxFontSizeMultiplier={1.5}
            selectionColor={colors.action}
            cursorColor={colors.action}
            style={numberStyle}
            testID="height-input"
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${copy.label} ${value} ${copy.unit}`}
            accessibilityHint={copy.edit}
            onPress={onEdit}
            testID="height-readout"
          >
            <AnimatedTextInput
              animatedProps={ruler.readoutProps}
              editable={false}
              caretHidden
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              maxFontSizeMultiplier={1.5}
              style={numberStyle}
            />
          </Pressable>
        )}
        <AppText
          accessible={false}
          language={language}
          maxFontSizeMultiplier={1.5}
          style={styles.unit}
        >
          {copy.unit}
        </AppText>
      </View>
      <View style={styles.ruler}>
        <HeightRuler
          ruler={ruler}
          language={language}
          label={copy.label}
          hint={copy.rulerHint}
          value={value}
          onAdjust={onAdjust}
        />
      </View>
      {error && (
        <AppText
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          language={language}
          style={styles.error}
        >
          {error}
        </AppText>
      )}
    </View>
  );
}
