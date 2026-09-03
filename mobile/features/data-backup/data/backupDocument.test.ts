import { describe, expect, it } from 'vitest';

import { EMPTY_CARRIER_DIGEST, parseBackupDocument } from './backupDocument';
import { BACKUP_FORMAT_VERSION, BACKUP_KIND } from './backupTypes';

const legacyDocument = {
  carrierDigest: EMPTY_CARRIER_DIGEST,
  dataVersion: 1,
  exportedAt: '2026-09-03T01:00:00.000Z',
  formatVersion: BACKUP_FORMAT_VERSION,
  kind: BACKUP_KIND,
  settings: {
    eveningReminderEnabled: true,
    eveningReminderTime: '21:30',
    morningReminderEnabled: false,
    morningReminderTime: '07:00',
    onboardingCompleted: true,
    targetWeight: '58.0',
    weightUnit: 'kg',
  },
  weightRecords: [
    {
      dateKey: '2026-09-02',
      period: 'morning',
      recordedAt: '2026-09-02T01:00:00.000Z',
      weight: '61.8',
    },
  ],
};

function parse(document: unknown) {
  return parseBackupDocument(new TextEncoder().encode(JSON.stringify(document)));
}

function currentDocument() {
  return {
    ...legacyDocument,
    dataVersion: 2,
    settings: { ...legacyDocument.settings, heightCm: '180.0', languagePreference: 'en' },
    weightRecords: [
      { ...legacyDocument.weightRecords[0], heightCmSnapshot: '170.0' },
      { ...legacyDocument.weightRecords[0], period: 'evening', heightCmSnapshot: null },
    ],
  };
}

describe('backup document height and language compatibility', () => {
  it('restores version 1 data with system language and no invented current or historical height', () => {
    const { snapshot } = parse(legacyDocument);
    expect(snapshot.settings).toEqual({
      ...legacyDocument.settings,
      heightCm: null,
      languagePreference: 'system',
    });
    expect(snapshot.weightRecords[0]).toMatchObject({ weight: '61.8', heightCmSnapshot: null });
  });

  it('preserves independent heights and the chosen language from version 2', () => {
    const { snapshot } = parse(currentDocument());
    expect(snapshot.settings).toMatchObject({ heightCm: '180.0', languagePreference: 'en' });
    expect(
      snapshot.weightRecords.find((record) => record.period === 'morning')?.heightCmSnapshot,
    ).toBe('170.0');
    expect(
      snapshot.weightRecords.find((record) => record.period === 'evening')?.heightCmSnapshot,
    ).toBeNull();
  });

  it.each([
    { heightCm: undefined },
    { heightCm: '0' },
    { heightCm: '170.55' },
    { heightCm: 170 },
    { languagePreference: undefined },
    { languagePreference: 'fr' },
  ])('rejects malformed new settings before restore: %j', (invalidSettings) => {
    const document = currentDocument();
    expect(() =>
      parse({ ...document, settings: { ...document.settings, ...invalidSettings } }),
    ).toThrow(expect.objectContaining({ code: 'invalid-backup' }));
  });

  it.each([undefined, '0', 'NaN', 170])(
    'rejects an invalid per-entry height %s',
    (heightCmSnapshot) => {
      const document = currentDocument();
      expect(() =>
        parse({
          ...document,
          weightRecords: [{ ...document.weightRecords[0], heightCmSnapshot }],
        }),
      ).toThrow(expect.objectContaining({ code: 'invalid-backup' }));
    },
  );

  it('rejects an unsupported future data version', () => {
    expect(() => parse({ ...currentDocument(), dataVersion: 3 })).toThrow(
      expect.objectContaining({ code: 'invalid-backup' }),
    );
  });

  it.each(['0', '1e2', '61.80001', '1000', ' 61.8 ', '61.', '-61.8'])(
    'rejects noncanonical stored kilogram values %s',
    (weight) => {
      const document = currentDocument();
      expect(() =>
        parse({ ...document, weightRecords: [{ ...document.weightRecords[0], weight }] }),
      ).toThrow(expect.objectContaining({ code: 'invalid-backup' }));
    },
  );

  it('rejects duplicate dates/periods, impossible dates and noncanonical timestamps', () => {
    const document = currentDocument();
    expect(() =>
      parse({ ...document, weightRecords: [document.weightRecords[0], document.weightRecords[0]] }),
    ).toThrow(expect.objectContaining({ code: 'invalid-backup' }));
    for (const change of [
      { dateKey: '2025-02-29' },
      { recordedAt: '2026-09-02T01:00:00Z' },
      { recordedAt: '2026-09-02T10:00:00.000+09:00' },
      { period: 'noon' },
    ]) {
      expect(() =>
        parse({ ...document, weightRecords: [{ ...document.weightRecords[0], ...change }] }),
      ).toThrow(expect.objectContaining({ code: 'invalid-backup' }));
    }
  });

  it('rejects oversized, malformed UTF-8 and empty documents before restoring', () => {
    for (const bytes of [new Uint8Array(), new Uint8Array([0xff]), new Uint8Array(1_048_577)]) {
      expect(() => parseBackupDocument(bytes)).toThrow(
        expect.objectContaining({ code: 'invalid-backup' }),
      );
    }
    expect(() => parse({ ...currentDocument(), weightRecords: Array(10_001).fill(null) })).toThrow(
      expect.objectContaining({ code: 'invalid-backup' }),
    );
  });
});
