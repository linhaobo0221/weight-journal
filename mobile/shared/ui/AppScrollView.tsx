import type { Ref } from 'react';
import { ScrollView, type ScrollViewProps } from 'react-native';

type AppScrollViewProps = ScrollViewProps & { ref?: Ref<ScrollView> };

/** Short screens stay still when content fits; genuine overflow remains scrollable. */
export function AppScrollView(props: AppScrollViewProps) {
  return (
    <ScrollView
      alwaysBounceVertical={false}
      bounces={false}
      contentInsetAdjustmentBehavior="never"
      overScrollMode="never"
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
}
