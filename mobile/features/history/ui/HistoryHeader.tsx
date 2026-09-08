import { Pressable, useWindowDimensions, View } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './HistoryHeader.styles';

type Props = {
  language: AppLanguage;
  title: string;
  subtitle: string;
  toggle?: { label: string; disabled: boolean; onPress: () => void };
};

export function HistoryHeader({ language, title, subtitle, toggle }: Props) {
  const { fontScale } = useWindowDimensions();

  const scaled = fontScale > 1;

  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <AppText
          language={language}
          weight="bold"
          accessibilityRole="header"
          style={[styles.title, !!toggle && !scaled && styles.titleWithToggle]}
        >
          {title}
        </AppText>

        {toggle && (
          <Pressable
            onPress={toggle.onPress}
            disabled={toggle.disabled}
            accessibilityRole="button"
            accessibilityLabel={toggle.label}
            accessibilityState={{ disabled: toggle.disabled }}
            hitSlop={4}
            testID="history-switch-view"
            style={({ pressed }) => [
              styles.toggle,
              !scaled && styles.toggleDock,
              pressed && styles.pressed,
            ]}
          >
            <AppText language={language} weight="medium" style={styles.toggleLabel}>
              {toggle.label}
            </AppText>
          </Pressable>
        )}
      </View>

      <View style={styles.subtitleSlot}>
        <AppText language={language} style={styles.subtitle}>
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}
