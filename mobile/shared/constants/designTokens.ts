/** Approved Figma foundations and product refinements; all locales share these values. */
export const colors = {
  paper: '#FCFAF7',
  ink: '#252C30',
  muted: '#68716F',
  peach: '#FCE8D0',
  mist: '#EAF0F8',
  sage: '#E3EBE3',
  night: '#29344B',
  nightMuted: '#CCD5E7',
  white: '#FFFFFF',
  line: '#E4E6DF',
  action: '#BE572C',
  actionPressed: '#9B4323',
  rulerTick: '#C3542C',
  rulerLabel: '#806734',
  error: '#A63A30',
  errorBackground: '#FBEAE6',
  chartBlue: '#637DAA',
  chartLine: '#CDD4D2',
} as const;

export const spacing = {
  micro: 2,
  optionGap: 6,
  small: 8,
  medium: 12,
  regular: 16,
  card: 20,
  page: 24,
  section: 32,
} as const;

export const radii = { button: 20, card: 24, horizon: 28, full: 999 } as const;

export const typography = {
  title: { fontSize: 28, lineHeight: 40 },

  statement: { fontSize: 28, lineHeight: 39 },

  greeting: { fontSize: 30, lineHeight: 42 },

  body: { fontSize: 14, lineHeight: 20 },

  caption: { fontSize: 13, lineHeight: 18 },

  label: { fontSize: 16, lineHeight: 22 },

  progress: { fontSize: 12, lineHeight: 17 },

  languageBadge: { fontSize: 12, lineHeight: 20 },
} as const;
