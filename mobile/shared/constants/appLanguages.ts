import type { AppLanguagePreference } from '@/infra/app-data/appDataTypes';
import type { AppLocale } from './translations';

export const APP_LANGUAGE_OPTIONS: readonly AppLanguagePreference[] = [
  'system',
  'zh-CN',
  'ja',
  'en',
];

export const APP_LANGUAGE_NAMES: Record<AppLocale, string> = {
  'zh-CN': '简体中文',
  ja: '日本語',
  en: 'English',
};
