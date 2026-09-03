import { Tabs } from 'expo-router';

import HistoryActiveIcon from '@/assets/icons/navigation/history-active.svg';
import HistoryInactiveIcon from '@/assets/icons/navigation/history-inactive.svg';
import SettingsActiveIcon from '@/assets/icons/navigation/settings-active.svg';
import SettingsInactiveIcon from '@/assets/icons/navigation/settings-inactive.svg';
import TodayActiveIcon from '@/assets/icons/navigation/today-active.svg';
import TodayInactiveIcon from '@/assets/icons/navigation/today-inactive.svg';
import TrendsActiveIcon from '@/assets/icons/navigation/trends-active.svg';
import TrendsInactiveIcon from '@/assets/icons/navigation/trends-inactive.svg';
import { tabRouteNames } from '@/shared/constants/routes';
import { useAppSettingsQuery } from '@/shared/hooks/app-data/useAppSettingsQuery';
import { useAppTranslation } from '@/shared/hooks/useAppTranslation';
import { AppDataErrorView } from '@/shared/ui/AppDataErrorView';
import { AppTabBar, type AppTabBarItem } from '@/shared/ui/AppTabBar';

const tabDefinitions = [
  {
    activeIcon: TodayActiveIcon,
    inactiveIcon: TodayInactiveIcon,
    labelKey: 'navigation.today',
    routeName: tabRouteNames.TODAY,
    testID: 'navigation.today.tab',
  },
  {
    activeIcon: TrendsActiveIcon,
    inactiveIcon: TrendsInactiveIcon,
    labelKey: 'navigation.trends',
    routeName: tabRouteNames.TRENDS,
    testID: 'navigation.trends.tab',
  },
  {
    activeIcon: HistoryActiveIcon,
    inactiveIcon: HistoryInactiveIcon,
    labelKey: 'navigation.history',
    routeName: tabRouteNames.HISTORY,
    testID: 'navigation.history.tab',
  },
  {
    activeIcon: SettingsActiveIcon,
    inactiveIcon: SettingsInactiveIcon,
    labelKey: 'navigation.settings',
    routeName: tabRouteNames.SETTINGS,
    testID: 'navigation.settings.tab',
  },
] as const;

export default function TabLayout() {
  const settingsQuery = useAppSettingsQuery();
  const { fonts, t } = useAppTranslation(settingsQuery.data?.languagePreference);

  if (!settingsQuery.data) {
    return settingsQuery.error ? (
      <AppDataErrorView onRetry={settingsQuery.reload} variant="tab" />
    ) : null;
  }

  return (
    <Tabs
      initialRouteName={tabRouteNames.TODAY}
      screenOptions={{ headerShown: false, lazy: false }}
      tabBar={({ navigation, state }) => {
        const items = tabDefinitions.flatMap<AppTabBarItem>((definition) => {
          const routeIndex = state.routes.findIndex((route) => route.name === definition.routeName);
          const route = state.routes[routeIndex];

          if (!route) {
            return [];
          }

          const selected = state.index === routeIndex;

          return [
            {
              activeIcon: definition.activeIcon,
              inactiveIcon: definition.inactiveIcon,
              key: route.key,
              label: t(definition.labelKey),
              onLongPress: () => {
                navigation.emit({ target: route.key, type: 'tabLongPress' });
              },
              onPress: () => {
                const event = navigation.emit({
                  canPreventDefault: true,
                  target: route.key,
                  type: 'tabPress',
                });

                if (event.defaultPrevented) {
                  return false;
                }

                if (!selected) {
                  navigation.navigate(route.name, route.params);
                }

                return true;
              },
              selected,
              testID: definition.testID,
            },
          ];
        });

        return <AppTabBar fonts={fonts} items={items} />;
      }}
    >
      <Tabs.Screen name={tabRouteNames.TODAY} />
      <Tabs.Screen name={tabRouteNames.TRENDS} />
      <Tabs.Screen name={tabRouteNames.HISTORY} />
      <Tabs.Screen name={tabRouteNames.SETTINGS} />
    </Tabs>
  );
}
