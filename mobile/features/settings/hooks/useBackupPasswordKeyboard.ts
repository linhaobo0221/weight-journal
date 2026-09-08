import { useCallback, useRef, useState } from 'react';
import { Keyboard, type TextInput } from 'react-native';
import type { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { spacing } from '@/shared/constants/designTokens';

/** 当前字段以真实排版高度保留键盘间距；位置变化后交给原生焦点测量重新避让。 */
export function useBackupPasswordKeyboard(active: boolean) {
  const passwordInput = useRef<TextInput>(null);
  const confirmationInput = useRef<TextInput>(null);
  const scrollView = useRef<KeyboardAwareScrollViewRef>(null);

  const [inputHeight, setInputHeight] = useState(0);

  // 单行安全文字在占位区垂直居中；预留半个槽高、字段底内距及键盘间隔。
  const bottomOffset = inputHeight / 2 + spacing.regular + spacing.page;

  const ensureVisible = useCallback(() => {
    if (active && (passwordInput.current?.isFocused() || confirmationInput.current?.isFocused())) {
      scrollView.current?.assureFocusedInputVisible();
    }
  }, [active]);

  const focusInput = useCallback(
    (height: number) => {
      if (!active) {
        return;
      }

      setInputHeight(height);
      ensureVisible();
    },
    [active, ensureVisible],
  );

  const focusConfirmation = useCallback(() => {
    if (active) {
      confirmationInput.current?.focus();
    }
  }, [active]);

  const dismiss = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  return {
    passwordInput,
    confirmationInput,
    scrollView,
    bottomOffset,
    focusInput,
    focusConfirmation,
    ensureVisible,
    dismiss,
  };
}
