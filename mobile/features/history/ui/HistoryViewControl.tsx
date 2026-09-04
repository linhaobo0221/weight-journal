import type { LocalizedFontFamilies } from '@/shared/constants/theme';
import { AppSegmentedControl } from '@/shared/ui/AppSegmentedControl';

export type HistoryView = 'calendar' | 'list';

type HistoryViewControlProps = {
  calendarLabel: string;
  fonts: LocalizedFontFamilies;
  listLabel: string;
  onChange: (view: HistoryView) => void;
  value: HistoryView;
};

export function HistoryViewControl({
  calendarLabel,
  fonts,
  listLabel,
  onChange,
  value,
}: HistoryViewControlProps) {
  return (
    <AppSegmentedControl
      fonts={fonts}
      onChange={onChange}
      options={[
        { label: calendarLabel, value: 'calendar', testID: 'history.view.calendar' },
        { label: listLabel, value: 'list', testID: 'history.view.list' },
      ]}
      value={value}
    />
  );
}
