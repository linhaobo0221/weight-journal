import type { ComponentProps } from 'react';
import { TextInput } from 'react-native';
import Animated from 'react-native-reanimated';
import { styles } from './AnimatedReadout.styles';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type Props = Readonly<
  Pick<
    ComponentProps<typeof AnimatedTextInput>,
    'animatedProps' | 'defaultValue' | 'style' | 'testID'
  >
>;

/** 只读数字通过原生属性逐帧更新；统一禁止编辑、焦点、键盘和光标。 */
export function AnimatedReadout({ animatedProps, defaultValue, style, testID }: Props) {
  return (
    <AnimatedTextInput
      animatedProps={animatedProps}
      defaultValue={defaultValue}
      editable={false}
      focusable={false}
      showSoftInputOnFocus={false}
      contextMenuHidden
      caretHidden
      accessible={false}
      allowFontScaling={false}
      pointerEvents="none"
      underlineColorAndroid="transparent"
      style={[styles.text, style]}
      testID={testID}
    />
  );
}
