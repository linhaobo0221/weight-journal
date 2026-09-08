const knownCodes = [
  'UNSUPPORTED_SETTINGS_SCHEMA',
  'SETTINGS_SCHEMA_VERSION',
  'SETTINGS_SCHEMA_OBJECTS',
  'SETTINGS_COLUMN_CONTRACT',
  'RECORDS_COLUMN_CONTRACT',
  'RECORDS_INDEX_CONTRACT',
  'INCOMPLETE_SETTINGS_SCHEMA',
  'SETTINGS_INTEGRITY_CHECK_FAILED',
  'LEGACY_DATA_CLEANUP_FAILED',
  'DEVELOPMENT_DATABASE_RESET_FAILED',
  'INCOMPLETE_STARTUP_FONTS',
  'INVALID_SAVED_SETTINGS',
  'ERR_FONT_API',
  'ERR_FONT_SOURCE',
  'ERR_FONT_FAMILY',
  'ERR_FONT_DOWNLOAD',
  'ERR_FONT_LOAD',
  'ERR_UNEXPECTED_EXCEPTION',
] as const;

const nativeMethods = [
  'initAsync',
  'execAsync',
  'prepareAsync',
  'runAsync',
  'getAllAsync',
  'getFirstAsync',
  'finalizeAsync',
  'closeAsync',
] as const;

/** Allowlisted diagnostics only: never log SQL, paths, saved values or the raw exception. */
export function reportStartupFailure(stage: 'fonts' | 'settings', error: unknown): void {
  if (!__DEV__) return;

  const message = error instanceof Error ? error.message : '';

  const nativeCode =
    typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;

  const knownCode = knownCodes.find((code) => message === code || nativeCode === code);

  const patterns = [
    [/no such table/i, 'SQLITE_TABLE_MISSING'],
    [/no such column/i, 'SQLITE_COLUMN_MISSING'],
    [/already exists/i, 'SQLITE_SCHEMA_EXISTS'],
    [/database (?:is )?locked/i, 'SQLITE_LOCKED'],
    [/database (?:is )?closed|closed database/i, 'SQLITE_CLOSED'],
    [/unable to open|cannot open|could not open/i, 'RESOURCE_OPEN_FAILED'],
    [/not a database|database disk image is malformed/i, 'SQLITE_INVALID_FILE'],
    [/syntax error/i, 'SQLITE_SYNTAX_ERROR'],
    [/constraint failed/i, 'SQLITE_CONSTRAINT_FAILED'],
    [/shared object|rejected.*type|cannot convert|casting/i, 'NATIVE_ARGUMENT_ERROR'],
    [/download|network request failed|could not be loaded/i, 'RESOURCE_LOAD_FAILED'],
  ] as const;

  const code = knownCode ?? patterns.find(([pattern]) => pattern.test(message))?.[1] ?? 'UNKNOWN';
  const operation = nativeMethods.find((method) => message.includes(`.${method}`)) ?? null;

  console.info('[startup:failed]', { stage, code, operation });
}
