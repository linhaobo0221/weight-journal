/** Mandatory app-wide page transition. Native Stack reverses the slide on pop. */
export const navigationTransition = {
  animation: 'slide_from_right',
  animationTypeForReplace: 'push',
  gestureDirection: 'horizontal',
  gestureEnabled: true,
} as const;
