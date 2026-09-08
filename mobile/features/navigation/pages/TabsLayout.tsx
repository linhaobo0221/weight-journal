import { Tabs } from 'expo-router/js-tabs';
import { appScreens } from '@/shared/constants/routes';
import { useTabSlide } from '../hooks/useTabSlide';
import { AppTabBar } from '../ui/AppTabBar';

/** One persistent bottom bar; the entry editor remains in the parent Native Stack. */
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
    </Tabs>
  );
}
