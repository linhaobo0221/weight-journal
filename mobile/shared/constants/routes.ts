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
  initialSetup: '/' as Href,
  morningWeight: '/morning-weight' as Href,
  settings: '/(tabs)/settings' as Href,
  targetWeight: '/target-weight' as Href,
  tomorrowRecommendation: '/tomorrow-recommendation' as Href,
  today: '/(tabs)/today' as Href,
  trends: '/(tabs)/trends' as Href,
} as const;
