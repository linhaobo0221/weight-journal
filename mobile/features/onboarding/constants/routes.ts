import { appRoutes, appScreens } from '@/shared/constants/routes';

export const onboardingRoutes = {
  welcome: '/',
  language: '/language',
  unit: '/unit',
  height: '/height',
  goal: '/goal',
  reminder: '/reminder',
  reminderTime: '/reminder-time',
  privacy: '/privacy',
  notificationPermission: '/notification-permission',
  complete: appRoutes.today,
} as const;
export const onboardingScreens = {
  welcome: 'index',
  language: 'language',
  unit: 'unit',
  height: 'height',
  goal: 'goal',
  reminder: 'reminder',
  reminderTime: 'reminder-time',
  privacy: 'privacy',
  notificationPermission: 'notification-permission',
  complete: appScreens.today,
} as const;
