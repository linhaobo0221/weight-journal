import { describe, expect, it } from 'vitest';

import { rootRouteNames, tabRouteNames } from '@/shared/constants/routes';

import {
  advanceRecordingDayNavigationLifecycle,
  anchorAppTabsToToday,
  createRecordingDayNavigationLifecycleState,
  type NavigationStateSnapshot,
  resetAppNavigationToToday,
} from './recordingDayNavigation';

const TAB_NAMES = [
  tabRouteNames.TODAY,
  tabRouteNames.TRENDS,
  tabRouteNames.HISTORY,
  tabRouteNames.SETTINGS,
] as const;

function createTabsState(activeTab: (typeof TAB_NAMES)[number]): NavigationStateSnapshot {
  const routes = TAB_NAMES.map((name) => ({ key: `${name}-key`, name }));
  const index = routes.findIndex((route) => route.name === activeTab);

  return {
    history: [
      { key: `${tabRouteNames.TODAY}-key`, type: 'route' },
      { key: `${activeTab}-key`, type: 'route' },
    ],
    index,
    key: 'tabs-key',
    preloadedRouteKeys: [],
    routeNames: [...TAB_NAMES],
    routes,
    stale: false,
    type: 'tab',
  };
}

function createRootState({
  activeTab = tabRouteNames.TODAY,
  screens = [],
}: {
  activeTab?: (typeof TAB_NAMES)[number];
  screens?: readonly { key: string; name: string; params?: Record<string, string> }[];
} = {}): NavigationStateSnapshot {
  return {
    index: screens.length,
    key: 'root-key',
    preloadedRoutes: [],
    routeNames: [rootRouteNames.TABS, ...screens.map((screen) => screen.name)],
    routes: [
      {
        key: 'root-tabs-key',
        name: rootRouteNames.TABS,
        state: createTabsState(activeTab),
      },
      ...screens,
    ],
    stale: false,
    type: 'stack',
  };
}

function getTabsState(state: NavigationStateSnapshot): NavigationStateSnapshot {
  const tabsState = state.routes.find((route) => route.name === rootRouteNames.TABS)?.state;

  if (!tabsState) {
    throw new Error('Missing tabs state in test fixture');
  }

  return tabsState;
}

describe('recording-day navigation reset', () => {
  it('discards a restored A3/A5 route on app start and opens A2', () => {
    const restoredState = createRootState({
      activeTab: tabRouteNames.SETTINGS,
      screens: [
        {
          key: 'morning-weight-key',
          name: 'morning-weight',
          params: { dateKey: '2026-08-31' },
        },
      ],
    });
    const resetState = resetAppNavigationToToday(restoredState);
    const tabsState = getTabsState(resetState);

    expect(resetState.routes).toHaveLength(1);
    expect(resetState.routes[0]?.name).toBe(rootRouteNames.TABS);
    expect(tabsState.routes[tabsState.index]?.name).toBe(tabRouteNames.TODAY);
    expect(tabsState.history).toEqual([{ key: 'today-key', type: 'route' }]);
  });

  it('keeps an open A3/A5 edit locked to its old date while making A2 the back target', () => {
    const editingState = createRootState({
      activeTab: tabRouteNames.SETTINGS,
      screens: [
        {
          key: 'evening-weight-key',
          name: 'evening-weight',
          params: { dateKey: '2026-08-31' },
        },
      ],
    });
    const anchoredState = anchorAppTabsToToday(editingState);
    const tabsState = getTabsState(anchoredState);

    expect(anchoredState.routes).toHaveLength(2);
    expect(anchoredState.routes[anchoredState.index]).toMatchObject({
      name: 'evening-weight',
      params: { dateKey: '2026-08-31' },
    });
    expect(tabsState.routes[tabsState.index]?.name).toBe(tabRouteNames.TODAY);
  });

  it('anchors any existing full-screen return chain to A2 after midnight', () => {
    const navigationState = createRootState({
      activeTab: tabRouteNames.HISTORY,
      screens: [
        { key: 'history-day-key', name: 'history-day' },
        { key: 'history-edit-key', name: 'history-morning-weight' },
      ],
    });
    const lifecycleState = {
      hasHandledAppStart: true,
      pendingTodayReset: false,
      recordingDateKey: '2026-08-31',
    };
    const decision = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState,
      navigationState,
    });

    expect(decision.action).toBe('anchor-tabs-to-today');
    expect(decision.state.pendingTodayReset).toBe(false);

    const anchoredState = anchorAppTabsToToday(navigationState);
    expect(anchoredState.routes.map((route) => route.name)).toEqual([
      rootRouteNames.TABS,
      'history-day',
      'history-morning-weight',
    ]);
    expect(getTabsState(anchoredState).routes[getTabsState(anchoredState).index]?.name).toBe(
      tabRouteNames.TODAY,
    );
  });

  it('lets A4/A6 remain visible only long enough to reload the new A2 snapshot', () => {
    const decision = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState: {
        hasHandledAppStart: true,
        pendingTodayReset: false,
        recordingDateKey: '2026-08-31',
      },
      navigationState: createRootState(),
    });

    expect(decision.action).toBe('none');
    expect(decision.state).toMatchObject({
      pendingTodayReset: false,
      recordingDateKey: '2026-09-01',
    });
  });

  it('waits on another bottom tab and clears the reset when Today is selected', () => {
    const afterMidnight = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState: {
        hasHandledAppStart: true,
        pendingTodayReset: false,
        recordingDateKey: '2026-08-31',
      },
      navigationState: createRootState({ activeTab: tabRouteNames.SETTINGS }),
    });

    expect(afterMidnight.action).toBe('none');
    expect(afterMidnight.state.pendingTodayReset).toBe(true);

    const afterTodayTabPress = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState: afterMidnight.state,
      navigationState: createRootState({ activeTab: tabRouteNames.TODAY }),
    });

    expect(afterTodayTabPress.action).toBe('none');
    expect(afterTodayTabPress.state.pendingTodayReset).toBe(false);
  });

  it('resets a restored non-Today tab during normal app startup', () => {
    const decision = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState: createRecordingDayNavigationLifecycleState('2026-09-01'),
      navigationState: createRootState({ activeTab: tabRouteNames.TRENDS }),
    });

    expect(decision.action).toBe('reset-app-to-today');
    expect(decision.state).toMatchObject({
      hasHandledAppStart: true,
      pendingTodayReset: false,
    });
  });

  it('does not interfere with A01 before the tabs exist', () => {
    const onboardingState: NavigationStateSnapshot = {
      index: 0,
      routes: [{ key: 'initial-setup-key', name: 'initial-setup' }],
      type: 'stack',
    };
    const decision = advanceRecordingDayNavigationLifecycle({
      currentRecordingDateKey: '2026-09-01',
      lifecycleState: createRecordingDayNavigationLifecycleState('2026-09-01'),
      navigationState: onboardingState,
    });

    expect(decision.action).toBe('none');
    expect(decision.state.hasHandledAppStart).toBe(false);
  });
});
