import { useLocales } from 'expo-localization';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from 'expo-router/js-tabs';
import { useContext, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import CalendarIcon from '@/assets/today/icon-calendar.svg';
import HistoryIcon from '@/assets/today/icon-history.svg';
import SettingsIcon from '@/assets/today/icon-settings.svg';
import TodayIcon from '@/assets/today/icon-today.svg';
import TrendsIcon from '@/assets/today/icon-trends.svg';
import { useAppSettings } from '@/features/settings';
import { motion } from '@/shared/constants/motion';
import { useMotionPreferences } from '@/shared/hooks/MotionPreferences';
import { useSelectionIndicator } from '@/shared/hooks/useSelectionIndicator';
import { resolveLanguage } from '@/shared/i18n/language';
import { translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import { indicatorWidth, styles } from './AppTabBar.styles';

const items = [
  { key: 'today', Icon: TodayIcon, width: 15.8, height: 15.8 },
  { key: 'trends', Icon: TrendsIcon, width: 15.8, height: 10.8 },
  { key: 'calendar', Icon: CalendarIcon, width: 15.8, height: 16.5 },
  { key: 'history', Icon: HistoryIcon, width: 24, height: 24 },
  { key: 'settings', Icon: SettingsIcon, width: 18.624, height: 18.624 },
] as const;

/** 五个一级目的页共用同一底栏，选中态由 Tab navigator 驱动。 */
export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { settings } = useAppSettings();
  const locales = useLocales();
  const { appActive } = useMotionPreferences();
  const reportHeight = useContext(BottomTabBarHeightCallbackContext);

  const language = resolveLanguage(
    settings?.language ?? 'system',
    locales.map((locale) => locale.languageTag),
  );

  const copy = translations[language].today.tabs;

  const [width, setWidth] = useState(0);

  const itemWidth = Math.min(64, Math.max(0, (width - 8) / items.length));
  const gap = Math.max(0, (width - 8 - itemWidth * items.length) / (items.length - 1));
  const selectedIndex = items.findIndex((item) => item.key === state.routes[state.index].name);

  const indicator = useSelectionIndicator({
    x: Math.max(0, selectedIndex) * (itemWidth + gap),
    width: itemWidth,
    active: appActive,
    durationMs: motion.M07.indicatorDuration,
    easing: motion.M07.easing,
  });

  return (
    <SafeAreaView
      edges={['bottom']}
      style={styles.footer}
      onLayout={(event) => reportHeight?.(event.nativeEvent.layout.height)}
    >
      <View
        style={styles.bar}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        accessibilityRole="tablist"
        testID="app-navigation"
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, indicatorWidth(itemWidth), indicator]}
        />

        {items.map(({ key, Icon, width, height }) => {
          const route = state.routes.find((candidate) => candidate.name === key);
          const selected = route?.key === state.routes[state.index].key;
          const disabled = !route || !appActive;

          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={copy[key]}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => {
                if (!route) {
                  return;
                }

                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!selected && !event.defaultPrevented) {
                  navigation.navigate(route.name, route.params);
                }
              }}
              onLongPress={() => {
                if (route) {
                  navigation.emit({ type: 'tabLongPress', target: route.key });
                }
              }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              testID={`navigation-${key}`}
            >
              <View style={styles.icon} accessibilityElementsHidden>
                <Icon width={width} height={height} />
              </View>

              <View style={styles.labelSlot}>
                <AppText language={language} weight="medium" numberOfLines={1} style={styles.label}>
                  {copy[key]}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
