import { type ForwardedRef, forwardRef } from 'react';
import type { ScrollView as ScrollViewType } from 'react-native';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewProps,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';

import {
  KEYBOARD_AWARE_FORM_BOTTOM_OFFSET,
  KEYBOARD_AWARE_FORM_EXTRA_KEYBOARD_SPACE,
  KEYBOARD_DISMISS_MODE,
} from '@/shared/utils/keyboard';

import { styles } from './KeyboardAwareFormScrollView.styles';

export type KeyboardAwareFormScrollViewProps = KeyboardAwareScrollViewProps;

const KeyboardAwareFormScrollView = forwardRef<ScrollViewType, KeyboardAwareFormScrollViewProps>(
  (
    {
      bottomOffset = KEYBOARD_AWARE_FORM_BOTTOM_OFFSET,
      extraKeyboardSpace = KEYBOARD_AWARE_FORM_EXTRA_KEYBOARD_SPACE,
      keyboardDismissMode = KEYBOARD_DISMISS_MODE,
      keyboardShouldPersistTaps = 'handled',
      mode = 'layout',
      showsVerticalScrollIndicator = false,
      style,
      ...props
    },
    ref,
  ) => (
    <KeyboardAwareScrollView
      ref={ref as ForwardedRef<KeyboardAwareScrollViewRef>}
      bottomOffset={bottomOffset}
      extraKeyboardSpace={extraKeyboardSpace}
      keyboardDismissMode={keyboardDismissMode}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      mode={mode}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      style={[styles.scrollView, style]}
      {...props}
    />
  ),
);

KeyboardAwareFormScrollView.displayName = 'KeyboardAwareFormScrollView';

export default KeyboardAwareFormScrollView;
