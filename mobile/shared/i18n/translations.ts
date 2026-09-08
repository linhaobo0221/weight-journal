import type { AppLanguage } from './language';
import en from './translations/en.json';
import ja from './translations/ja.json';
import zhCN from './translations/zh-CN.json';

export type Translations = typeof zhCN;

/** 文案来自对应 Figma 节点及产品明确批准的覆盖内容。 */
export const translations: Record<AppLanguage, Translations> = {
  'zh-CN': zhCN,
  ja,
  en,
};
