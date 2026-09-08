import { Text, type TextProps } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { type FontWeight, getFontRuns } from '@/shared/utils/fontRuns';
import { getFontStyle, styles } from './AppText.styles';

type Props = Omit<
  TextProps,
  | 'children'
  | 'allowFontScaling'
  | 'maxFontSizeMultiplier'
  | 'adjustsFontSizeToFit'
  | 'minimumFontScale'
  | 'dynamicTypeRamp'
> & {
  children: string;
  language: AppLanguage;
  weight?: FontWeight;
};

/** 按内容分配字体，并按产品合同固定设计字号，系统字号不改变文字或混排基线。 */
export function AppText({ children, language, weight = 'regular', style, ...props }: Props) {
  const runs = getFontRuns(children, language);
  const languageScript = language === 'en' ? 'latin' : language;
  const singleRun = runs.length === 1 ? runs[0] : undefined;
  const base = singleRun?.script ?? languageScript;

  return (
    <Text
      {...props}
      allowFontScaling={false}
      adjustsFontSizeToFit={false}
      accessibilityLanguage={language}
      style={[styles.text, style, getFontStyle(base, weight)]}
    >
      {/* 单一字体直接控制原生文字，纯数字不保留按页面语言选择的 Noto 外层。 */}
      {singleRun
        ? children
        : runs.map((run) => (
            <Text key={run.start} allowFontScaling={false} style={getFontStyle(run.script, weight)}>
              {run.text}
            </Text>
          ))}
    </Text>
  );
}
