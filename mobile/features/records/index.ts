/** Record snapshots and opt-in preview fixtures; SQL and editor details remain private. */
export { readCalendarMonth, readDayRecords, readWeightRange } from './api/weightRecords';
export { createMockWeightRecords } from './data/mockWeightRecords';
export type { DayRecords, RecordPeriod, WeightRecord } from './model/weightRecord';
