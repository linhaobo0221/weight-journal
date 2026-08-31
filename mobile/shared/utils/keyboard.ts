import type { ScrollViewProps } from 'react-native';
import { Platform } from 'react-native';

export const KEYBOARD_DISMISS_MODE: NonNullable<ScrollViewProps['keyboardDismissMode']> =
  Platform.OS === 'ios' ? 'interactive' : 'on-drag';

export const KEYBOARD_AWARE_FORM_BOTTOM_OFFSET =
  Platform.select({
    ios: 88,
    android: 24,
    default: 48,
  }) ?? 48;

export const KEYBOARD_AWARE_FORM_EXTRA_KEYBOARD_SPACE =
  Platform.select({
    ios: 64,
    android: 0,
    default: 0,
  }) ?? 0;

export const KEYBOARD_STICKY_FOOTER_OFFSET = {
  closed: 0,
  opened: 0,
} as const;
