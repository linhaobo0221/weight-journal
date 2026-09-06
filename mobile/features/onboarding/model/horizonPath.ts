import source from '@/assets/onboarding/horizon-keyframes.json';

/** Interpolate the actual Figma paths; never translate the night region or draw a substitute wave. */
export function getHorizonPath(phase: number): string {
  'worklet';
  if (phase <= 0 || phase >= 3) return source.restPath;
  const segment = Math.floor(phase);
  const fraction = phase - segment;
  const from = source.values[segment];
  const to = source.values[segment + 1];
  let coordinate = 0;
  let path = '';
  for (const command of source.commands) {
    if (command !== null) {
      path += command;
    } else {
      path += `${String(from[coordinate] + (to[coordinate] - from[coordinate]) * fraction)} `;
      coordinate += 1;
    }
  }
  return path;
}
