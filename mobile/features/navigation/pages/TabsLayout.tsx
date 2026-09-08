import { Tabs } from 'expo-router/js-tabs';
import { appScreens } from '@/shared/constants/routes';
import { useTabSlide } from '../hooks/useTabSlide';
import { AppTabBar } from '../ui/AppTabBar';

/** 保留已访问 Tab 的视图，避免快速 slide 与原生视图分离竞争导致设置内层 Stack 白屏。 */
export default function TabsLayout() {
  const screenOptions = useTabSlide();

  return (
    <Tabs
      initialRouteName={appScreens.today}
      backBehavior="history"
      detachInactiveScreens={false}
      screenOptions={screenOptions}
      tabBar={(props) => <AppTabBar {...props} />}
    >
      <Tabs.Screen name={appScreens.today} />
      <Tabs.Screen name={appScreens.trends} />
      <Tabs.Screen name={appScreens.calendar} />
      <Tabs.Screen name={appScreens.history} />
      <Tabs.Screen name={appScreens.settings} />
    </Tabs>
  );
}
