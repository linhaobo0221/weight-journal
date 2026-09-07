import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useWeightEntryController } from '@/features/records/hooks/useWeightEntryController';
import { isRecordPeriod, type RecordPeriod } from '@/features/records/model/weightRecord';
import { WeightEntryHeader } from '@/features/records/ui/WeightEntryHeader';
import { WeightEntryReadout } from '@/features/records/ui/WeightEntryReadout';
import { appRoutes } from '@/shared/constants/routes';
import { AppText } from '@/shared/ui/AppText';
import { InlineErrorNotice } from '@/shared/ui/InlineErrorNotice';
import { NumericKeypad } from '@/shared/ui/NumericKeypad';
import { PrimaryButton } from '@/shared/ui/PrimaryButton';
import { styles } from './WeightEntryPage.styles';

function WeightEntryScreen({ period }: { period: RecordPeriod }) {
  const editor = useWeightEntryController(period);
  const { language, copy } = editor;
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
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
      >
        {editor.load.kind === 'ready' ? (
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
            editable={!editor.busy && !editor.conflict}
            inputRef={editor.input}
            inputLabel={copy.entry.inputLabel}
            onChangeText={editor.changeText}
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
        ) : editor.load.kind === 'loading' && !editor.load.failed ? (
          <AppText language={language} style={styles.loading}>
            {copy.entry.loading}
          </AppText>
        ) : null}
        <InlineErrorNotice
          language={language}
          active={editor.active}
          message={editor.load.kind !== 'ready' && editor.load.failed ? copy.entry.loadError : null}
          retry={{
            label: copy.entry.retry,
            onPress: editor.retryLoad,
            disabled: editor.load.kind !== 'error' || !editor.active,
          }}
          testID="weight-entry-load-error"
        />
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
        <AppText language={language} style={styles.localOnly}>
          {copy.entry.localOnly}
        </AppText>
      </NumericKeypad>
    </View>
  );
}

export default function WeightEntryPage() {
  const { period } = useLocalSearchParams<{ period?: string | string[] }>();
  if (!isRecordPeriod(period)) return <Redirect href={appRoutes.today} />;
  return <WeightEntryScreen key={period} period={period} />;
}
