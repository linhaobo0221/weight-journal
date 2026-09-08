/** 公开记录快照及显式启用的预览样例，SQL 和编辑实现保留为模块私有。 */
export { deleteWeightDay } from './api/deleteWeightDay';
export {
  replaceWeightRecordsInTransaction,
  restoredWeightRecordsMatch,
} from './api/restoreWeightRecords';
export {
  readAllWeightRecordsFromDatabase,
  readCalendarMonth,
  readDayRecords,
  readWeightRange,
} from './api/weightRecords';
export { createMockCalendarMonth, createMockWeightRecords } from './data/mockWeightRecords';
export { findMockWeightScenario } from './data/mockWeightScenarios';
export { goalProgress } from './model/goalProgress';
export { presentWeightPeriod, type WeightPeriodReadout } from './model/recordPresentation';
export type {
  DayRecords,
  DeleteWeightDayCommand,
  RecordPeriod,
  WeightRecord,
} from './model/weightRecord';
export { isWeightRecordValid } from './model/weightRecord';
export { WeightPairCard } from './ui/WeightPairCard';
