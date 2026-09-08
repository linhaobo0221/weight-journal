/** Record snapshots and opt-in preview fixtures; SQL and editor details remain private. */
export { deleteWeightDay } from './api/deleteWeightDay';
export { readCalendarMonth, readDayRecords, readWeightRange } from './api/weightRecords';
export { createMockCalendarMonth, createMockWeightRecords } from './data/mockWeightRecords';
export { findMockWeightScenario } from './data/mockWeightScenarios';
export { presentWeightPeriod, type WeightPeriodReadout } from './model/recordPresentation';
export type {
  DayRecords,
  DeleteWeightDayCommand,
  RecordPeriod,
  WeightRecord,
} from './model/weightRecord';
export { WeightPairCard } from './ui/WeightPairCard';
