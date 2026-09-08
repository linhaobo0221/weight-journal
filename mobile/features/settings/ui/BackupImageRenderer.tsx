import { useEffect, useRef } from 'react';
import { PixelRatio, Platform, View } from 'react-native';
import Svg, { G, Rect, Text as SvgText, TSpan } from 'react-native-svg';
import BackupMark from '@/assets/settings/backup-preview-mark.svg';
import type { BackupRenderRequest } from '@/features/settings/hooks/useBackupImageRenderer';
import type { AppLanguage } from '@/shared/i18n/language';
import type { Translations } from '@/shared/i18n/translations';
import { type FontWeight, fontFamilies, getFontRuns } from '@/shared/utils/fontRuns';
import { drawing, getExportTextBaseline, styles } from './BackupImageRenderer.styles';

type Props = Readonly<{
  request: BackupRenderRequest;
  language: AppLanguage;
  copy: Translations['backupCreation']['preview'];
  onReady: (base64: string) => void;
  onError: () => void;
}>;

type CopyProps = Readonly<{
  language: AppLanguage;
  text: string;
  weight?: FontWeight;
  x: number;
  centerY: number;
  fontSize: number;
  fill: string;
  right?: boolean;
}>;

function ExportCopy({
  language,
  text,
  weight = 'regular',
  x,
  centerY,
  fontSize,
  fill,
  right = false,
}: CopyProps) {
  const base = language === 'en' ? 'latin' : language;

  return (
    <SvgText
      x={x}
      y={getExportTextBaseline({ centerY, fontSize, latin: base === 'latin' })}
      fill={fill}
      fontSize={fontSize}
      fontFamily={fontFamilies[base][weight]}
      textAnchor={right ? 'end' : 'start'}
    >
      {getFontRuns(text, language).map((run) => (
        <TSpan key={run.start} fontFamily={fontFamilies[run.script][weight]}>
          {run.text}
        </TSpan>
      ))}
    </SvgText>
  );
}

/** 这里导出原始蓝色卡片；屏幕预览继续由普通 React Native 组件呈现。 */
export function BackupImageRenderer({ request, language, copy, onReady, onError }: Props) {
  const svg = useRef<Svg>(null);

  const density = PixelRatio.get();
  const renderWidth = Math.ceil(request.size.width / density);
  const renderHeight = Math.ceil(request.size.height / density);

  useEffect(() => {
    let disposed = false;
    const timeout = setTimeout(onError, 30_000);

    const frame = requestAnimationFrame(() => {
      if (!svg.current) {
        onError();

        return;
      }

      svg.current.toDataURL(
        (base64) => {
          if (!disposed) {
            clearTimeout(timeout);

            if (base64) {
              onReady(base64);
            } else {
              onError();
            }
          }
        },
        {
          width: Platform.OS === 'ios' ? renderWidth : request.size.width,
          height: Platform.OS === 'ios' ? renderHeight : request.size.height,
        },
      );
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    };
  }, [request, renderWidth, renderHeight, onReady, onError]);

  return (
    <View
      style={styles.exportHost}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      collapsable={false}
    >
      <Svg
        ref={svg}
        width={renderWidth}
        height={renderHeight}
        viewBox="0 0 345 204"
        preserveAspectRatio="none"
      >
        <Rect width={345} height={204} fill={drawing.paper} />
        <Rect width={345} height={204} rx={drawing.cornerRadius} fill={drawing.background} />

        <G x={drawing.brand.x} y={drawing.brand.y}>
          <BackupMark width={drawing.brand.width} height={drawing.brand.height} />
        </G>

        <ExportCopy language={language} text={copy.brandTitle} weight="bold" {...drawing.title} />
        <ExportCopy language={language} text={copy.imageType} {...drawing.type} />
        <Rect {...drawing.rule} />

        <SvgText
          x={drawing.count.x}
          y={getExportTextBaseline({ ...drawing.count, latin: true })}
          fontSize={drawing.count.fontSize}
          fontFamily={fontFamilies.latin.regular}
          fill={drawing.count.fill}
        >
          <TSpan>{String(request.summary.recordsCount)}</TSpan>
          <TSpan
            dx={drawing.countLabel.gap}
            y={getExportTextBaseline({ ...drawing.countLabel, latin: language === 'en' })}
            fontSize={drawing.countLabel.fontSize}
            fill={drawing.countLabel.fill}
          >
            {getFontRuns(copy.countLabel, language).map((run) => (
              <TSpan key={run.start} fontFamily={fontFamilies[run.script].regular}>
                {run.text}
              </TSpan>
            ))}
          </TSpan>
        </SvgText>

        <ExportCopy language="en" text={request.summary.createdAtLabel} {...drawing.date} />
        <ExportCopy language={language} text={copy.encrypted} right {...drawing.encrypted} />
      </Svg>
    </View>
  );
}
