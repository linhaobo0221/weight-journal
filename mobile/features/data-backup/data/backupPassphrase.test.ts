import { describe, expect, it } from 'vitest';

import {
  BACKUP_PASSPHRASE_MAX_LENGTH,
  BACKUP_PASSPHRASE_MIN_LENGTH,
  normalizeBackupPassphrase,
  validateBackupPassphrase,
} from './backupPassphrase';

describe('backupPassphrase', () => {
  it('accepts both inclusive length boundaries by Unicode code point', () => {
    expect(validateBackupPassphrase('界'.repeat(BACKUP_PASSPHRASE_MIN_LENGTH))).toBe('valid');
    expect(validateBackupPassphrase('界'.repeat(BACKUP_PASSPHRASE_MAX_LENGTH))).toBe('valid');
  });

  it('rejects empty, whitespace-only, short, and overlong passphrases', () => {
    expect(validateBackupPassphrase('')).toBe('empty');
    expect(validateBackupPassphrase('            ')).toBe('empty');
    expect(validateBackupPassphrase('a'.repeat(BACKUP_PASSPHRASE_MIN_LENGTH - 1))).toBe(
      'too-short',
    );
    expect(validateBackupPassphrase('a'.repeat(BACKUP_PASSPHRASE_MAX_LENGTH + 1))).toBe('too-long');
  });

  it('normalizes canonically equivalent passphrases to the same NFC value', () => {
    expect(normalizeBackupPassphrase('Cafe\u0301 password')).toBe(
      normalizeBackupPassphrase('Caf\u00e9 password'),
    );
  });
});
