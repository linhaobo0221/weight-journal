import { rootRouteNames, tabRouteNames } from '@/shared/constants/routes';

export type NavigationRouteSnapshot = Readonly<{
  key: string;
  name: string;
  state?: NavigationStateSnapshot;
  [field: string]: unknown;
}>;

export type NavigationStateSnapshot = Readonly<{
  history?: readonly unknown[];
  index: number;
  routes: readonly NavigationRouteSnapshot[];
  type: string;
  [field: string]: unknown;
}>;

export type RecordingDayNavigationLifecycleState = Readonly<{
  hasHandledAppStart: boolean;
  pendingTodayReset: boolean;
  recordingDateKey: string;
}>;

export type RecordingDayNavigationAction = 'anchor-tabs-to-today' | 'none' | 'reset-app-to-today';

type RecordingDayNavigationDecision = Readonly<{
  action: RecordingDayNavigationAction;
  state: RecordingDayNavigationLifecycleState;
}>;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isNavigationStateSnapshot(value: unknown): value is NavigationStateSnapshot {
  return (
    isObject(value) &&
    typeof value.type === 'string' &&
    Number.isInteger(value.index) &&
    Array.isArray(value.routes)
  );
}

function getAppTabsRoute(state: NavigationStateSnapshot): NavigationRouteSnapshot | null {
  return state.routes.find((route) => route.name === rootRouteNames.TABS) ?? null;
}

function getAppTabsState(state: NavigationStateSnapshot): NavigationStateSnapshot | null {
  if (state.type === 'tab') {
    return state.routes.some((route) => route.name === tabRouteNames.TODAY) ? state : null;
  }

  const tabsRoute = getAppTabsRoute(state);
  return isNavigationStateSnapshot(tabsRoute?.state) ? tabsRoute.state : null;
}

function isTodayHistory(history: readonly unknown[] | undefined, todayRouteKey: string): boolean {
  if (history?.length !== 1) {
    return false;
  }

  const [historyEntry] = history;
  return (
    isObject(historyEntry) && historyEntry.type === 'route' && historyEntry.key === todayRouteKey
  );
}

function selectTodayTab(state: NavigationStateSnapshot): NavigationStateSnapshot {
  if (state.type !== 'tab') {
    return state;
  }

  const todayIndex = state.routes.findIndex((route) => route.name === tabRouteNames.TODAY);

  if (todayIndex < 0) {
    return state;
  }

  const todayRoute = state.routes[todayIndex];

  if (state.index === todayIndex && isTodayHistory(state.history, todayRoute.key)) {
    return state;
  }

  return {
    ...state,
    history: [{ key: todayRoute.key, type: 'route' }],
    index: todayIndex,
  };
}

/** Keeps the current full-screen flow visible while making A2 its final back destination. */
export function anchorAppTabsToToday(state: NavigationStateSnapshot): NavigationStateSnapshot {
  if (state.type === 'tab') {
    return selectTodayTab(state);
  }

  const tabsRouteIndex = state.routes.findIndex((route) => route.name === rootRouteNames.TABS);

  if (tabsRouteIndex < 0) {
    return state;
  }

  const tabsRoute = state.routes[tabsRouteIndex];

  if (!isNavigationStateSnapshot(tabsRoute.state)) {
    return state;
  }

  const nextTabsState = selectTodayTab(tabsRoute.state);

  if (nextTabsState === tabsRoute.state) {
    return state;
  }

  return {
    ...state,
    routes: state.routes.map((route, routeIndex) =>
      routeIndex === tabsRouteIndex ? { ...route, state: nextTabsState } : route,
    ),
  };
}

/** Removes a restored previous-session flow so every normal app launch starts from A2. */
export function resetAppNavigationToToday(state: NavigationStateSnapshot): NavigationStateSnapshot {
  const anchoredState = anchorAppTabsToToday(state);

  if (anchoredState.type !== 'stack') {
    return anchoredState;
  }

  const tabsRoute = getAppTabsRoute(anchoredState);

  if (!tabsRoute) {
    return anchoredState;
  }

  if (anchoredState.routes.length === 1 && anchoredState.index === 0) {
    return anchoredState;
  }

  return {
    ...anchoredState,
    index: 0,
    ...('preloadedRoutes' in anchoredState ? { preloadedRoutes: [] } : {}),
    routes: [tabsRoute],
  };
}

export function hasAppTabs(state: NavigationStateSnapshot): boolean {
  return getAppTabsState(state) !== null;
}

export function isTodayTabVisible(state: NavigationStateSnapshot): boolean {
  const tabsState = getAppTabsState(state);

  if (!tabsState) {
    return false;
  }

  if (state.type === 'stack') {
    const tabsRouteIndex = state.routes.findIndex((route) => route.name === rootRouteNames.TABS);

    if (state.index !== tabsRouteIndex) {
      return false;
    }
  }

  return tabsState.routes[tabsState.index]?.name === tabRouteNames.TODAY;
}

export function hasRootScreenAboveTabs(state: NavigationStateSnapshot): boolean {
  if (state.type !== 'stack') {
    return false;
  }

  const tabsRouteIndex = state.routes.findIndex((route) => route.name === rootRouteNames.TABS);
  return tabsRouteIndex >= 0 && state.index !== tabsRouteIndex;
}

export function createRecordingDayNavigationLifecycleState(
  recordingDateKey: string,
): RecordingDayNavigationLifecycleState {
  return {
    hasHandledAppStart: false,
    pendingTodayReset: false,
    recordingDateKey,
  };
}

/** Pure coordinator for cold start, foreground rollover and later navigation changes. */
export function advanceRecordingDayNavigationLifecycle({
  currentRecordingDateKey,
  lifecycleState,
  navigationState,
}: {
  currentRecordingDateKey: string;
  lifecycleState: RecordingDayNavigationLifecycleState;
  navigationState: NavigationStateSnapshot;
}): RecordingDayNavigationDecision {
  const didRecordingDayChange = lifecycleState.recordingDateKey !== currentRecordingDateKey;
  const nextState: RecordingDayNavigationLifecycleState = {
    ...lifecycleState,
    pendingTodayReset: lifecycleState.pendingTodayReset || didRecordingDayChange,
    recordingDateKey: currentRecordingDateKey,
  };

  if (!hasAppTabs(navigationState)) {
    return { action: 'none', state: nextState };
  }

  if (!nextState.hasHandledAppStart) {
    return {
      action: 'reset-app-to-today',
      state: {
        ...nextState,
        hasHandledAppStart: true,
        pendingTodayReset: false,
      },
    };
  }

  if (!nextState.pendingTodayReset) {
    return { action: 'none', state: nextState };
  }

  if (isTodayTabVisible(navigationState)) {
    return {
      action: 'none',
      state: { ...nextState, pendingTodayReset: false },
    };
  }

  if (hasRootScreenAboveTabs(navigationState)) {
    return {
      action: 'anchor-tabs-to-today',
      state: { ...nextState, pendingTodayReset: false },
    };
  }

  return { action: 'none', state: nextState };
}
