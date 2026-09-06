/** Timings are milliseconds; see docs/ui-animation-requirements.md. */
export const motion = {
  M01: {
    sunDuration: 240,
    moonDelay: 100,
    moonDuration: 240,
    segmentDurations: [400, 600, 600],
    curveEasing: [0.4, 0, 0.2, 1],
  },
  M02: {
    duration: 220,
    reducedDuration: 80,
    stepDuration: 160,
    enterDistance: 24,
    exitDistance: 12,
    enterEasing: [0.2, 0, 0, 1],
    exitEasing: [0.4, 0, 1, 1],
  },
} as const;
