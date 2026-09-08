/** Completed-onboarding destinations; route pages remain thin Expo Router entries. */
export const appRoutes = {
  today: '/today',
  trends: '/trends',
  calendar: '/calendar',
  history: '/history',
  historyDay: '/history-day',
  weightEntry: '/weight-entry',
} as const;

export const appScreens = {
  tabs: '(tabs)',
  today: 'today',
  trends: 'trends',
  calendar: 'calendar',
  history: 'history',
  historyDay: 'history-day',
  weightEntry: 'weight-entry',
} as const;
