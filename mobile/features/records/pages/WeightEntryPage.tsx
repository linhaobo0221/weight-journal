import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useWeightEntryController } from '@/features/records/hooks/useWeightEntryController';
import { isRecordPeriod, type RecordPeriod } from '@/features/records/model/weightRecord';
import { WeightEntryHeader } from '@/features/records/ui/WeightEntryHeader';
import { WeightEntryReadout } from '@/features/records/ui/WeightEntryReadout';
import { spacing } from '@/shared/constants/designTokens';
import { appRoutes } from '@/shared/constants/routes';
import { useScrollEndSpace } from '@/shared/hooks/useScrollEndSpace';
import { AppText } from '@/shared/ui/AppText';
import { DataLoadingMessage } from '@/shared/ui/DataLoadingMessage';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { isLocalDateKey, localDateKey } from '@/shared/utils/localDate';
import { getScrollContentStyle, styles } from './WeightEntryPage.styles';

function WeightEntryScreen({ period, date }: { period: RecordPeriod; date?: string }) {
  const editor = useWeightEntryController(period, date);

  const { language, copy } = editor;

  const loadingRecords = editor.load.kind === 'loading' && !editor.load.failed;

  const { endSpace, onViewportLayout, onBodyLayout } = useScrollEndSpace(
    spacing.regular,
    spacing.small,
  );

  return (
    <View
      style={[styles.screen, period === 'evening' && styles.evening]}
      testID={`entry-${period}-weight`}
    >
      <WeightEntryHeader
        language={language}
        title={editor.title}
        unit={editor.unit}
        backLabel={copy.common.back}
        disabled={editor.busy}
        onBack={editor.back}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={getScrollContentStyle(endSpace)}
        onLayout={onViewportLayout}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical={false}
      >
        <View
          style={[styles.content, loadingRecords && styles.loadingContent]}
          onLayout={onBodyLayout}
        >
          {editor.load.kind === 'ready' && (
            <WeightEntryReadout
              language={language}
              period={period}
              periodLabel={editor.periodLabel}
              date={editor.date}
              value={editor.value}
              unit={editor.unit}
              previous={editor.previousText}
              hint={copy.entry.hint}
              invalid={editor.invalid}
              errorTitle={copy.entry.invalidTitle}
              errorRange={editor.errorRange}
              active={editor.active}
              inputLabel={copy.entry.inputLabel}
              hasSaveError={editor.saveError !== null}
              saveNotice={
                <InlineErrorNotice
                  language={language}
                  active={editor.active}
                  message={editor.saveError}
                  detail={copy.entry.inputRetained}
                  retry={
                    editor.conflict
                      ? undefined
                      : { label: copy.entry.retry, onPress: editor.save, disabled: !editor.canSave }
                  }
                  testID="weight-entry-save-error"
                />
              }
            />
          )}

          {loadingRecords && (
            <DataLoadingMessage
              language={language}
              title={copy.common.loadingRecordsTitle}
              caption={copy.common.loadingRecordsCaption}
              testID="weight-entry-records-loading"
            />
          )}

          <InlineErrorNotice
            language={language}
            active={editor.active}
            message={
              editor.load.kind !== 'ready' && editor.load.failed ? copy.entry.loadError : null
            }
            retry={{
              label: copy.entry.retry,
              onPress: editor.retryLoad,
              disabled: editor.load.kind !== 'error' || !editor.active,
            }}
            testID="weight-entry-load-error"
          />
        </View>
      </ScrollView>

      <NumericKeypad
        onKey={editor.key}
        deleteLabel={copy.entry.delete}
        decimalLabel={copy.entry.decimal}
        disabled={editor.load.kind !== 'ready' || editor.busy || editor.conflict || !editor.active}
      >
        <PrimaryButton
          language={language}
          label={editor.saveLabel}
          onPress={editor.save}
          disabled={!editor.canSave}
          testID="weight-entry-save"
        />

        <View style={styles.localOnlySlot}>
          <AppText language={language} style={styles.localOnly}>
            {copy.entry.localOnly}
          </AppText>
        </View>
      </NumericKeypad>
    </View>
  );
}

export default function WeightEntryPage() {
  const { period, date } = useLocalSearchParams<{
    period?: string | string[];
    date?: string | string[];
  }>();

  if (!isRecordPeriod(period)) {
    return <Redirect href={appRoutes.today} />;
  }

  if (
    date !== undefined &&
    (typeof date !== 'string' || !isLocalDateKey(date) || date > localDateKey(new Date()))
  ) {
    return <Redirect href={appRoutes.history} />;
  }

  return <WeightEntryScreen key={`${period}-${date ?? 'today'}`} period={period} date={date} />;
}
