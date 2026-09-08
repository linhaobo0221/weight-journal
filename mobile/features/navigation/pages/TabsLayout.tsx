import { Tabs } from 'expo-router/js-tabs';
import { appScreens } from '@/shared/constants/routes';
import { useTabSlide } from '../hooks/useTabSlide';
import { AppTabBar } from '../ui/AppTabBar';

/** 底栏保持挂载；录入编辑页由父级 Native Stack 管理。 */
export default function TabsLayout() {
  const screenOptions = useTabSlide();

  return (
    <Tabs
      initialRouteName={appScreens.today}
      backBehavior="history"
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
