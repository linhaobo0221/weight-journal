import type { Href } from 'expo-router';

export const tabRouteNames = {
  HISTORY: 'history',
  SETTINGS: 'settings',
  TODAY: 'today',
  TRENDS: 'trends',
} as const;

export const routes = {
  eveningWeight: '/evening-weight' as Href,
  history: '/(tabs)/history' as Href,
  historyDay: '/history-day' as Href,
  historyEveningWeight: '/history-evening-weight' as Href,
  historyMorningWeight: '/history-morning-weight' as Href,
  initialSetup: '/initial-setup' as Href,
  morningWeight: '/morning-weight' as Href,
  settings: '/(tabs)/settings' as Href,
  targetWeight: '/target-weight' as Href,
  tomorrowRecommendation: '/tomorrow-recommendation' as Href,
  today: '/(tabs)/today' as Href,
  trends: '/(tabs)/trends' as Href,
} as const;
