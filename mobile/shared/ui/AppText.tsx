import { Text, type TextProps } from 'react-native';
import type { AppLanguage } from '@/shared/i18n/language';
import { type FontWeight, getFontRuns } from '@/shared/utils/fontRuns';
import { getFontStyle, styles } from './AppText.styles';

type Props = Omit<TextProps, 'children'> & {
  children: string;
  language: AppLanguage;
  weight?: FontWeight;
};

/** 共用文字原语按实际语言和字符片段选择字体，数字也独立处理。 */
export function AppText({ children, language, weight = 'regular', style, ...props }: Props) {
  const base = language === 'en' ? 'latin' : language;

  return (
    <Text
      {...props}
      accessibilityLanguage={language}
      style={[styles.text, style, getFontStyle(base, weight)]}
    >
      {getFontRuns(children, language).map((run) => (
        <Text key={run.start} style={getFontStyle(run.script, weight)}>
          {run.text}
        </Text>
      ))}
    </Text>
  );
}
