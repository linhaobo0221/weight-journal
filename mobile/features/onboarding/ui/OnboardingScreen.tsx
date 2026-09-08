import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './OnboardingScreen.styles';

/** Keep the footer at the bottom when it fits, and reachable on small screens / large text. */
export function OnboardingScreen({ children, footer }: PropsWithChildren<{ footer: ReactNode }>) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="never"
      automaticallyAdjustsScrollIndicatorInsets={false}
      alwaysBounceVertical={false}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
      <View style={styles.spacer} />

      <SafeAreaView edges={['bottom']}>
        <View style={styles.footer}>{footer}</View>
      </SafeAreaView>
    </ScrollView>
  );
}
