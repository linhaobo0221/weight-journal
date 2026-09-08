import { type RefObject, useRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { colors } from '@/shared/constants/designTokens';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './BackupPasswordField.styles';

type Props = Readonly<{
  language: AppLanguage;
  label: string;
  placeholder: string;
  value: string;
  invalid: boolean;
  errorHint?: string;
  editable: boolean;
  inputRef: RefObject<TextInput | null>;
  returnKeyType: 'next' | 'done';
  testID: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onSubmit: () => void;
  onFocus: (height: number) => void;
  onFocusedLayout: () => void;
}>;

/** 口令使用本页获批的系统安全输入；占位文案独立分段并保留自然换行空间。 */
export function BackupPasswordField({
  language,
  label,
  placeholder,
  value,
  invalid,
  errorHint,
  editable,
  inputRef,
  returnKeyType,
  testID,
  onChange,
  onBlur,
  onSubmit,
  onFocus,
  onFocusedLayout,
}: Props) {
  const valueHeight = useRef(0);
  const focused = useRef(false);

  return (
    <Pressable
      accessible={false}
      disabled={!editable}
      onPress={() => inputRef.current?.focus()}
      onLayout={() => {
        if (focused.current) {
          onFocusedLayout();
        }
      }}
      style={[styles.card, invalid && styles.invalid]}
      testID={`${testID}-card`}
    >
      <View style={styles.labelSlot}>
        <AppText language={language} accessible={false} style={styles.label}>
          {label}
        </AppText>
      </View>

      <View
        style={styles.valueSlot}
        onLayout={(event) => {
          valueHeight.current = event.nativeEvent.layout.height;

          if (focused.current) {
            onFocus(valueHeight.current);
          }
        }}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <AppText
            language={language}
            weight="medium"
            style={[styles.placeholder, value.length > 0 && styles.hiddenPlaceholder]}
          >
            {placeholder}
          </AppText>
        </View>

        <TextInput
          ref={inputRef}
          allowFontScaling={false}
          value={value}
          onChangeText={onChange}
          editable={editable}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          smartInsertDelete={false}
          returnKeyType={returnKeyType}
          submitBehavior="submit"
          onSubmitEditing={onSubmit}
          onFocus={() => {
            focused.current = true;

            onFocus(valueHeight.current);
          }}
          onBlur={() => {
            focused.current = false;

            onBlur();
          }}
          accessibilityLabel={label}
          accessibilityLanguage={language}
          accessibilityHint={invalid ? errorHint : placeholder}
          accessibilityState={{ disabled: !editable }}
          aria-invalid={invalid}
          selectionColor={colors.action}
          underlineColorAndroid="transparent"
          style={styles.input}
          testID={testID}
        />
      </View>
    </Pressable>
  );
}
