import { Pressable, View } from 'react-native';
import CalendarIcon from '@/assets/today/icon-calendar.svg';
import HistoryIcon from '@/assets/today/icon-history.svg';
import SettingsIcon from '@/assets/today/icon-settings.svg';
import TodayIcon from '@/assets/today/icon-today.svg';
import TrendsIcon from '@/assets/today/icon-trends.svg';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { styles } from './TodayNavigation.styles';

const items = [
  { key: 'today', Icon: TodayIcon, width: 15.8, height: 15.8 },
  { key: 'trends', Icon: TrendsIcon, width: 15.8, height: 10.8 },
  { key: 'calendar', Icon: CalendarIcon, width: 15.8, height: 16.5 },
  { key: 'history', Icon: HistoryIcon, width: 24, height: 24 },
  { key: 'settings', Icon: SettingsIcon, width: 18.624, height: 18.624 },
] as const;
type Props = {
  language: AppLanguage;
  copy: Translations['today']['tabs'];
  onTodayPress: () => void;
};

/** Single fixed navigation surface; unimplemented destinations are explicitly disabled. */
export function TodayNavigation({ language, copy, onTodayPress }: Props) {
  return (
    <View style={styles.footer}>
      <View style={styles.bar} accessibilityRole="tablist" testID="today-navigation">
        {items.map(({ key, Icon, width, height }) => {
          const selected = key === 'today';
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={copy[key]}
              accessibilityState={{ selected, disabled: !selected }}
              disabled={!selected}
              onPress={selected ? onTodayPress : undefined}
              style={({ pressed }) => [
                styles.item,
                selected && styles.selected,
                pressed && styles.pressed,
              ]}
              testID={`navigation-${key}`}
            >
              <View style={styles.icon} accessibilityElementsHidden>
                <Icon width={width} height={height} />
              </View>
              <View style={styles.labelSlot}>
                <AppText
                  language={language}
                  weight="medium"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={styles.label}
                >
                  {copy[key]}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
