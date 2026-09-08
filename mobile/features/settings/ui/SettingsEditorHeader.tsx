import { Pressable, View } from 'react-native';
import BackIcon from '@/assets/settings/icon-back.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './SettingsEditorHeader.styles';

type Props = {
  readonly language: AppLanguage;
  readonly title: string;
  readonly subtitle: string;
  readonly backLabel: string;
  readonly disabled: boolean;
  readonly onBack: () => void;
};

/** 标题区保留返回按钮与正文间的真实留白，长标题按自然行高撑开。 */
export function SettingsEditorHeader({
  language,
  title,
  subtitle,
  backLabel,
  disabled,
  onBack,
}: Props) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        testID="settings-editor-back"
      >
        <BackIcon width={24} height={24} />
      </Pressable>

      <View style={styles.copy}>
        <AppText language={language} weight="bold" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>

        <View style={styles.subtitleSlot}>
          <AppText language={language} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </View>
      </View>
    </View>
  );
}
