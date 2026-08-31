export const BACKUP_PASSPHRASE_MIN_LENGTH = 12;
export const BACKUP_PASSPHRASE_MAX_LENGTH = 128;

export type BackupPassphraseValidation = 'empty' | 'too-long' | 'too-short' | 'valid';

export function normalizeBackupPassphrase(passphrase: string): string {
  return passphrase.normalize('NFC');
}

export function validateBackupPassphrase(passphrase: string): BackupPassphraseValidation {
  const normalizedPassphrase = normalizeBackupPassphrase(passphrase);
  const characters = Array.from(normalizedPassphrase);

  if (characters.length === 0 || normalizedPassphrase.trim().length === 0) {
    return 'empty';
  }

  if (characters.length < BACKUP_PASSPHRASE_MIN_LENGTH) {
    return 'too-short';
  }

  if (characters.length > BACKUP_PASSPHRASE_MAX_LENGTH) {
    return 'too-long';
  }

  return 'valid';
}
