import { useWindowDimensions, View } from 'react-native';
import type { Translations } from '@/shared/i18n/translations';
import { AppText } from '@/shared/ui/AppText';
import type { TrendPresentation } from '../model/trendPresentation';
import { TrendChart } from './TrendChart';
import { meanNumberLayout, meanUnitLayout, styles } from './TrendDetails.styles';

type Props = {
  view: TrendPresentation;
  copy: Translations['trends'];
  enabled: boolean;
  onSelect: (index: number) => void;
};

/** Range statistics and all four selected-day values always belong to one snapshot. */
export function TrendDetails({ view, copy, enabled, onSelect }: Props) {
  const { language } = view;
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.group}>
      <View style={styles.card}>
        <View style={styles.summary}>
          <View style={styles.mean}>
            <View style={styles.meanLabelSlot}>
              <AppText language={language} style={styles.meanLabel}>
                {view.labels.average}
              </AppText>
            </View>
            <View style={styles.meanValue}>
              <View style={styles.numberSlot}>
                <AppText language={language} style={[styles.number, meanNumberLayout(fontScale)]}>
                  {view.average}
                </AppText>
              </View>
              <View style={[styles.unitSlot, meanUnitLayout(fontScale)]}>
                <AppText language={language} style={styles.unit}>
                  {view.unit}
                </AppText>
              </View>
            </View>
          </View>
          <View style={styles.readout}>
            <View style={styles.summaryRangeSlot}>
              <AppText language={language} style={styles.summaryRange}>
                {view.range}
              </AppText>
            </View>
            <View style={styles.readingSlot}>
              <AppText language={language} weight="medium" style={styles.reading}>
                {view.high}
              </AppText>
            </View>
            <View style={styles.readingSlot}>
              <AppText language={language} weight="medium" style={styles.reading}>
                {view.low}
              </AppText>
            </View>
          </View>
        </View>
        <TrendChart view={view} copy={copy} enabled={enabled} onSelect={onSelect} />
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <AppText language={language} style={[styles.legendText, styles.morning]}>
              {copy.morningLegend}
            </AppText>
          </View>
          <View style={styles.legendItem}>
            <AppText language={language} style={[styles.legendText, styles.evening]}>
              {copy.eveningLegend}
            </AppText>
          </View>
          <View style={styles.rangeSlot}>
            <AppText language={language} style={styles.range}>
              {view.range}
            </AppText>
          </View>
        </View>
      </View>
      {[view.metrics.slice(0, 2), view.metrics.slice(2)].map((row) => (
        <View key={row[0].key} style={styles.metricRow}>
          {row.map((metric) => {
            const color =
              metric.key === 'morning' || metric.key === 'morningChange'
                ? styles.morning
                : styles.evening;
            return (
              <View key={metric.key} style={styles.metric}>
                <View style={styles.metricLabelSlot}>
                  <AppText language={language} weight="medium" style={[styles.metricLabel, color]}>
                    {metric.label}
                  </AppText>
                  {metric.date ? (
                    <AppText
                      language={language}
                      weight="medium"
                      style={[styles.metricLabel, color]}
                    >
                      {metric.date}
                    </AppText>
                  ) : null}
                </View>
                <AppText language={language} weight="medium" style={[styles.metricValue, color]}>
                  {metric.value}
                </AppText>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
