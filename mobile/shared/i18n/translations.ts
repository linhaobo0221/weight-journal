import type { AppLanguage } from './language';
import en from './translations/en.json';
import ja from './translations/ja.json';
import zhCN from './translations/zh-CN.json';

export type Translations = typeof zhCN;

/** Copy follows the matching Figma nodes and explicit product wording overrides. */
export const translations: Record<AppLanguage, Translations> = {
  'zh-CN': zhCN,
  ja,
  en,
};
