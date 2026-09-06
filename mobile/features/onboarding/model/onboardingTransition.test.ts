import { describe, expect, it } from 'vitest';

import {
  createOnboardingTransitionRanges,
  getOnboardingTransitionFrame,
} from './onboardingTransition';

describe('M02 card motion', () => {
  it('moves the incoming card +24 to 0 and outgoing card 0 to -12 when advancing', () => {
    expect(getOnboardingTransitionFrame(0, { previous: false, back: false })).toEqual({
      opacity: 0,
      translateX: 24,
    });
    expect(getOnboardingTransitionFrame(1, { previous: false, back: false })).toEqual({
      opacity: 1,
      translateX: 0,
    });
    expect(getOnboardingTransitionFrame(0, { previous: true, back: false })).toEqual({
      opacity: 1,
      translateX: -0,
    });
    expect(getOnboardingTransitionFrame(1, { previous: true, back: false })).toEqual({
      opacity: 0,
      translateX: -12,
    });
  });

  it('reverses distances and card roles on back, including a cancelled swipe', () => {
    expect(getOnboardingTransitionFrame(1, { previous: false, back: true })).toEqual({
      opacity: 1,
      translateX: 0,
    });
    expect(getOnboardingTransitionFrame(0, { previous: false, back: true })).toEqual({
      opacity: 0,
      translateX: 12,
    });
    expect(getOnboardingTransitionFrame(1, { previous: true, back: true })).toEqual({
      opacity: 0,
      translateX: -24,
    });
    expect(getOnboardingTransitionFrame(0, { previous: true, back: true })).toEqual({
      opacity: 1,
      translateX: -0,
    });
    const halfway = getOnboardingTransitionFrame(0.6, { previous: false, back: true });
    expect(halfway.translateX).toBeGreaterThan(0);
    expect(halfway.translateX).toBeLessThan(12);
    expect(getOnboardingTransitionFrame(1, { previous: false, back: true }).opacity).toBe(1);
  });

  it('uses the specified incoming and outgoing cubic control points', () => {
    // Exact points at cubic parameter t=0.5: x=0.2 / 0.65, y=0.5.
    expect(getOnboardingTransitionFrame(0.2, { previous: false, back: false }).opacity).toBeCloseTo(
      0.5,
      7,
    );
    expect(getOnboardingTransitionFrame(0.65, { previous: true, back: false }).opacity).toBeCloseTo(
      0.5,
      7,
    );
  });

  it.each([
    { previous: false, back: false },
    { previous: true, back: false },
    { previous: false, back: true },
    { previous: true, back: true },
  ])('keeps native interpolation error below 0.001 logical pixels: %j', (transition) => {
    const ranges = createOnboardingTransitionRanges(transition);
    for (let index = 0; index < ranges.inputRange.length - 1; index += 1) {
      const progress = (ranges.inputRange[index] + ranges.inputRange[index + 1]) / 2;
      const exact = getOnboardingTransitionFrame(progress, transition);
      const interpolated = (ranges.translateX[index] + ranges.translateX[index + 1]) / 2;
      expect(Math.abs(exact.translateX - interpolated)).toBeLessThan(0.001);
    }
  });
});
