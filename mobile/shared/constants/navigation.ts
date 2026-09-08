/** 全 App 必须使用页面 slide，Native Stack 在返回时反向播放。 */
export const navigationTransition = {
  animation: 'slide_from_right',
  animationTypeForReplace: 'push',
  gestureDirection: 'horizontal',
  gestureEnabled: true,
} as const;

/** Tab 保留 SDK 的动画时序，由场景 Hook 将滑动扩展到完整屏宽。 */
export const tabNavigationTransition = { animation: 'shift' } as const;
