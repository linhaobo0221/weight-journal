/** Timings are milliseconds; see docs/ui-animation-requirements.md. */
export const motion = {
  M03: { duration: 120, easing: [0.2, 0, 0, 1] },
  M04: { pressDuration: 60, releaseDuration: 100, easing: [0.2, 0, 0, 1] },
  M08: { errorDuration: 120, clearDuration: 100, easing: [0.2, 0, 0, 1] },
  M02: {
    stepDuration: 160,
    enterEasing: [0.2, 0, 0, 1],
  },
} as const;
