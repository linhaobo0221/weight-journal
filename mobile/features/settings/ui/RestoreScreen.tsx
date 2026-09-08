import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SettingsEditorHeader } from '@/features/settings/ui/SettingsEditorHeader';
import type { AppLanguage } from '@/shared/i18n/language';
import { styles } from './RestoreScreen.styles';

type Props = Readonly<{
  language: AppLanguage;
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
  disabled: boolean;
  children: ReactNode;
  footer?: ReactNode;
  testID: string;
}>;

/** 七个恢复状态共用安全区与页尾关系；正文超出可用空间时按内容自然滚动。 */
export function RestoreScreen({
  language,
  title,
  subtitle,
  backLabel,
  onBack,
  disabled,
  children,
  footer,
  testID,
}: Props) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen} testID={testID}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, footer !== undefined && styles.withFooter]}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
        removeClippedSubviews={false}
      >
        <View>
          <SettingsEditorHeader
            language={language}
            title={title}
            subtitle={subtitle}
            backLabel={backLabel}
            disabled={disabled}
            onBack={onBack}
          />

          <View style={styles.body}>{children}</View>
        </View>

        {footer}
      </ScrollView>
    </SafeAreaView>
  );
}
