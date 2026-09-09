/** 时长统一为毫秒，开发规约见 docs/agents/ui-animation-requirements.md。 */
export const motion = {
  M05: { indicatorDuration: 180, contentDuration: 160, easing: [0.2, 0, 0, 1] },

  M06: {
    monthDuration: 180,
    periodDuration: 160,
    selectionDuration: 120,
    monthOffset: 20,
    easing: [0.2, 0, 0, 1],
  },

  M07: { indicatorDuration: 180, easing: [0.2, 0, 0, 1] },

  M04: { pressDuration: 60, releaseDuration: 100, easing: [0.2, 0, 0, 1] },

  M08: { errorDuration: 120, clearDuration: 100, easing: [0.2, 0, 0, 1] },

  M09: {
    overlayDuration: 160,
    dialogDuration: 180,
    exitDuration: 140,
    easing: [0.2, 0, 0, 1],
    exitEasing: [0.4, 0, 1, 1],
  },

  M10: { stageDuration: 140, resultDuration: 180, easing: [0.2, 0, 0, 1] },

  M02: {
    stepDuration: 160,
    enterEasing: [0.2, 0, 0, 1],
  },
} as const;
