/** Mandatory app-wide page transition. Native Stack reverses the slide on pop. */
export const navigationTransition = {
  animation: 'slide_from_right',
  animationTypeForReplace: 'push',
  gestureDirection: 'horizontal',
  gestureEnabled: true,
} as const;

/** Tab navigation retains the SDK timing; its scene hook expands the slide to the full viewport. */
export const tabNavigationTransition = { animation: 'shift' } as const;
