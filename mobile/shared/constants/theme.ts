import { APP_LOCALES, type AppLocale } from './translations';

export const colors = {
  background: '#FAFAF7',
  surface: '#FFFFFF',
  surfaceMuted: '#F2F0ED',
  textPrimary: '#1A1A1A',
  textSecondary: '#736A61',
  brand: '#5F7D6F',
  brandText: '#4A6154',
  changeAccent: '#C96D56',
  changeText: '#A54D3A',
  changeSubtle: '#FFF0ED',
  decrease: '#4A8F79',
  decreaseText: '#3A6E5C',
  divider: '#E5E1DB',
  editableBorder: '#D8E0DC',
  progressTrack: '#EBE8E3',
  selectionSubtle: '#E8F0EC',
  eveningAccent: '#645BA8',
  eveningSubtle: '#F2EFFF',
  morningAccent: '#D19C45',
  numericForeground: '#292522',
  overnightSubtle: '#EFF8E8',
  controlSubtle: '#EAECE6',
  morningSubtle: '#FFF5D9',
  action: '#F28C3A',
  tabActiveBackground: '#FFF0DC',
  tabActiveForeground: '#8F3A10',
  tabInactiveForeground: '#736A61',
  tabBorder: '#E9DED1',
  switchOn: '#B9501B',
  switchOff: '#F7F0E7',
  switchBorder: '#E9DED1',
  modalBackdrop: 'rgba(26, 26, 26, 0.3)',
  white: '#FFFFFF',
} as const;

const localizedFontFamilies = {
  [APP_LOCALES.ENGLISH]: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    bold: 'Inter_700Bold',
  },
  [APP_LOCALES.CHINESE]: {
    regular: 'NotoSansSC_400Regular',
    medium: 'NotoSansSC_500Medium',
    bold: 'NotoSansSC_700Bold',
  },
  [APP_LOCALES.JAPANESE]: {
    regular: 'NotoSansJP_400Regular',
    medium: 'NotoSansJP_500Medium',
    bold: 'NotoSansJP_700Bold',
  },
} as const;

export const dataFontFamilies = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type LocalizedFontFamilies = (typeof localizedFontFamilies)[AppLocale];

export function getLocalizedFontFamilies(locale: AppLocale): LocalizedFontFamilies {
  return localizedFontFamilies[locale];
}
