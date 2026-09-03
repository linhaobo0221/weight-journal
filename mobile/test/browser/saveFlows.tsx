import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

import { BackupError } from '@/features/data-backup/data/backupTypes';
import { useExportBackupPage } from '@/features/data-backup/hooks/useExportBackupPage';
import { useRestoreBackupPage } from '@/features/data-backup/hooks/useRestoreBackupPage';
import { useDeleteHistoryDay } from '@/features/history/hooks/useDeleteHistoryDay';
import { useInitialSetupPage } from '@/features/onboarding/hooks/useInitialSetupPage';
import { useAppLanguagePage } from '@/features/settings/hooks/useAppLanguagePage';
import { useHeightPage } from '@/features/settings/hooks/useHeightPage';
import { useReminderTimePage } from '@/features/settings/hooks/useReminderTimePage';
import { useWeightUnitPage } from '@/features/settings/hooks/useWeightUnitPage';
import { useTargetWeightPage } from '@/features/target-weight/hooks/useTargetWeightPage';
import { useWeightEntryPage } from '@/features/weight-entry/hooks/useWeightEntryPage';
import type { WeightEntrySavePayload } from '@/features/weight-entry/types';
import { getRecordingDateKey } from '@/infra/app-data/recordingDay';
import { useRepositoryQuery } from '@/shared/hooks/app-data/useRepositoryQuery';
import { useCurrentDeviceTime } from '@/shared/hooks/useCurrentDeviceTime';
import { createTestBackup, createTestSettings } from '@/test/fixtures/appData';

import { backupBoundary } from './backupBoundary';
import { appStateListeners, backend, feedback, navigation } from './nativeBoundaries';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const cleanups: (() => Promise<void>)[] = [];
const results: { name: string; passed: boolean; error?: string }[] = [];

function equal(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

async function mountHook<Value>(useValue: () => Value) {
  let current: Value;
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  function Probe() {
    current = useValue();
    return null;
  }
  const render = () =>
    act(async () => {
      root.render(createElement(Probe));
    });
  let mounted = true;
  const unmount = async () => {
    if (!mounted) return;
    mounted = false;
    await act(async () => root.unmount());
    container.remove();
  };
  cleanups.push(unmount);
  await render();
  return {
    get current() {
      return current;
    },
    render,
    unmount,
  };
}

async function test(name: string, run: () => Promise<void>) {
  backend.reset();
  backupBoundary.reset();
  try {
    await run();
    results.push({ name, passed: true });
  } catch (error) {
    results.push({ name, passed: false, error: String(error) });
  } finally {
    for (const cleanup of cleanups.splice(0)) await cleanup();
    equal(backend.listeners.size, 0);
    equal(appStateListeners.size, 0);
  }
}

async function run() {
  await test('height: validate, lock duplicate saves, wait for persistence before returning', async () => {
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    const hook = await mountHook(() => useHeightPage(null, false));
    equal(hook.current.canSave, false);
    await act(async () => hook.current.handleSavePress());
    equal(backend.calls.length, 0);
    await act(async () => {
      for (const digit of '170') hook.current.handleDigitPress(digit);
    });
    equal(hook.current.canSave, true);
    await act(async () => {
      hook.current.handleSavePress();
      hook.current.handleSavePress();
    });
    equal(backend.calls, [{ method: 'height', value: '170' }]);
    equal(hook.current.isSaving, true);
    equal(navigation.calls, []);
    await act(async () => pending.resolve());
    equal(hook.current.isSaving, false);
    equal(navigation.calls, [{ action: 'back' }]);
  });

  await test('height: failed save retains input and allows retry; clear writes null', async () => {
    backend.save = async () => {
      throw new Error('Injected write failure');
    };
    const hook = await mountHook(() => useHeightPage('170.0', true));
    await act(async () => hook.current.handleClearPress());
    equal(hook.current.saveError, true);
    equal(hook.current.isSaving, false);
    equal(hook.current.displayValue, '170.0');
    equal(navigation.calls, []);
    backend.save = async () => undefined;
    await act(async () => hook.current.handleClearPress());
    equal(hook.current.saveError, false);
    equal(
      backend.calls.map((call) => call.value),
      [null, null],
    );
    equal(navigation.calls, [{ action: 'back' }]);
  });

  await test('height: parent refresh preserves the form baseline and fallback destination', async () => {
    let initialHeight: string | null = null;
    const hook = await mountHook(() => useHeightPage(initialHeight, false));
    await act(async () => {
      for (const digit of '170') hook.current.handleDigitPress(digit);
    });
    initialHeight = '170.0';
    await hook.render();
    equal(hook.current.canSave, true);
    equal(hook.current.canClear, false);
    navigation.hasBack = false;
    await act(async () => hook.current.handleSavePress());
    equal(navigation.calls, [{ action: 'replace', destination: '/initial-setup' }]);
  });

  await test('height: finishing a pending save after unmount does not navigate', async () => {
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    const hook = await mountHook(() => useHeightPage('170.0', true));
    await act(async () => hook.current.handleClearPress());
    await hook.unmount();
    await act(async () => pending.resolve());
    equal(navigation.calls, []);
  });

  await test('unit: saves the chosen unit once and suppresses completion after unmount', async () => {
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    const hook = await mountHook(() => useWeightUnitPage('kg'));
    await act(async () => hook.current.setSelectedWeightUnit('lb'));
    await act(async () => {
      void hook.current.handleSavePress();
      void hook.current.handleSavePress();
    });
    equal(backend.calls, [{ method: 'unit', value: 'lb' }]);
    equal(hook.current.isSaving, true);
    await hook.unmount();
    await act(async () => pending.resolve());
    equal(navigation.calls, []);
  });

  await test('goal: starts empty, converts pounds to canonical kilograms, preserves failure and retry', async () => {
    const hook = await mountHook(() => useTargetWeightPage(null, 'lb'));
    equal(hook.current.canSave, false);
    await act(async () => {
      for (const digit of '100') hook.current.handleDigitPress(digit);
    });
    backend.save = async () => {
      throw new Error('Injected write failure');
    };
    await act(async () => hook.current.handleSavePress());
    equal(hook.current.saveError, true);
    equal(hook.current.targetWeight, '100');
    equal(navigation.calls, []);
    backend.save = async () => undefined;
    await act(async () => hook.current.handleSavePress());
    equal(backend.calls, [
      { method: 'goal', value: '45.3592' },
      { method: 'goal', value: '45.3592' },
    ]);
    equal(hook.current.saveError, false);
    equal(navigation.calls, [{ action: 'back' }]);
  });

  await test('entry: preserves the original edit timestamp, converts jin, and ignores duplicate save', async () => {
    const pending = Promise.withResolvers<void>();
    const payloads: WeightEntrySavePayload[] = [];
    const recordedAt = new Date('2026-09-03T01:00:00Z');
    const hook = await mountHook(() =>
      useWeightEntryPage('zh-CN', 'jin', {
        initialRecordedAt: recordedAt,
        initialWeight: '61.8',
        onSave: (payload) => {
          payloads.push(payload);
          return pending.promise;
        },
      }),
    );
    equal(hook.current.weight, '123.6');
    equal(hook.current.timeLabel, '10:00');
    await act(async () => {
      void hook.current.handleSavePress();
      void hook.current.handleSavePress();
    });
    equal(payloads, [{ recordedAt, weight: '61.8' }]);
    if (payloads[0].recordedAt === recordedAt) throw new Error('Timestamp was not copied');
    equal(navigation.calls, []);
    await act(async () => pending.resolve());
    equal(navigation.calls, [{ action: 'back' }]);
  });

  await test('language: waits for save and reconciliation; reminder failure stays on the page', async () => {
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    backend.reconcile = async () => {
      throw new Error('Injected reminder failure');
    };
    const hook = await mountHook(() => useAppLanguagePage(true, 'ja'));
    await act(async () => {
      void hook.current.selectLanguage('en');
      void hook.current.selectLanguage('zh-CN');
    });
    equal(backend.calls, [{ method: 'language', value: 'en' }]);
    equal(hook.current.isSaving, true);
    await act(async () => pending.resolve());
    equal(backend.calls, [
      { method: 'language', value: 'en' },
      { method: 'reconcile', value: 'ja' },
    ]);
    equal(hook.current.reminderError, true);
    equal(hook.current.saveError, false);
    equal(navigation.calls, []);
    backend.reconcile = async () => undefined;
    await act(async () => hook.current.selectLanguage('en'));
    equal(hook.current.reminderError, false);
    equal(navigation.calls, [{ action: 'back' }]);
  });

  await test('language: persistence failure does not reconcile or navigate', async () => {
    backend.save = async () => {
      throw new Error('Injected write failure');
    };
    const hook = await mountHook(() => useAppLanguagePage(true, 'ja'));
    await act(async () => hook.current.selectLanguage('en'));
    equal(backend.calls, [{ method: 'language', value: 'en' }]);
    equal(hook.current.saveError, true);
    equal(hook.current.isSaving, false);
    equal(navigation.calls, []);
  });

  await test('query: newest request wins, refresh retains old data, failure releases loading', async () => {
    const requests: ReturnType<typeof Promise.withResolvers<string>>[] = [];
    const load = () => {
      const request = Promise.withResolvers<string>();
      requests.push(request);
      return request.promise;
    };
    const shouldReload = () => true;
    const hook = await mountHook(() => useRepositoryQuery({ load, shouldReload }));
    await act(async () => hook.current.reload());
    await act(async () => requests[1].resolve('new'));
    await act(async () => requests[0].resolve('stale'));
    equal(hook.current.data, 'new');
    await act(async () => {
      for (const listener of backend.listeners) listener({ type: 'settings' });
    });
    equal(hook.current.data, 'new');
    equal(hook.current.isLoading, true);
    await act(async () => requests[2].reject(new Error('Injected query failure')));
    equal(hook.current.data, 'new');
    equal(hook.current.error?.message, 'Injected query failure');
    equal(hook.current.isLoading, false);
  });

  await test('reminder time: failure stays, retry saves the picker value once, then returns', async () => {
    const hook = await mountHook(() => useReminderTimePage('morning', createTestSettings(), 'en'));
    await act(async () => {
      hook.current.setHour(8);
      hook.current.setMinute(15);
    });
    backend.save = async () => {
      throw new Error('Injected scheduling failure');
    };
    await act(async () => hook.current.handleSavePress());
    equal(navigation.calls, []);
    equal(feedback.length, 1);
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    await act(async () => {
      void hook.current.handleSavePress();
      void hook.current.handleSavePress();
    });
    equal(backend.calls.length, 2);
    equal(hook.current.reminderTime, '08:15');
    await act(async () => pending.resolve());
    equal(navigation.calls, [{ action: 'back' }]);
    await act(async () => hook.current.handleSavePress());
    equal(backend.calls.length, 2);
  });

  await test('onboarding: keeps local choices, blocks duplicate completion and routes only after success', async () => {
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    const hook = await mountHook(() => useInitialSetupPage(createTestSettings(), 'en'));
    await act(async () => hook.current.setMorningReminderEnabled(false));
    await act(async () => {
      void hook.current.handleStartRecordingPress();
      void hook.current.handleStartRecordingPress();
    });
    equal(backend.calls, [
      {
        method: 'onboarding',
        value: {
          locale: 'en',
          reminderPreferences: { eveningReminderEnabled: true, morningReminderEnabled: false },
        },
      },
    ]);
    equal(navigation.calls, []);
    await act(async () => pending.resolve());
    equal(navigation.calls, [{ action: 'replace', destination: '/(tabs)/today' }]);
  });

  await test('history deletion: cancellation does not write; failure stays; confirmation deletes once', async () => {
    const hook = await mountHook(() =>
      useDeleteHistoryDay({ dateKey: '2026-09-03', onDeleted: navigation.back }),
    );
    await act(async () => hook.current.requestDelete());
    equal(hook.current.dialogMode, 'confirmation');
    await act(async () => hook.current.dismissDialog());
    equal(backend.calls, []);
    backend.save = async () => {
      throw new Error('Injected deletion failure');
    };
    await act(async () => hook.current.confirmDelete());
    equal(hook.current.dialogMode, 'error');
    equal(hook.current.isDeleting, false);
    equal(navigation.calls, []);
    const pending = Promise.withResolvers<void>();
    backend.save = () => pending.promise;
    await act(async () => {
      void hook.current.confirmDelete();
      void hook.current.confirmDelete();
      hook.current.dismissDialog();
    });
    equal(hook.current.isDeleting, true);
    equal(backend.calls.length, 2);
    await act(async () => pending.resolve());
    equal(navigation.calls, [{ action: 'back' }]);
    await act(async () => hook.current.confirmDelete());
    equal(backend.calls.length, 2);
  });

  const summary = {
    endDateKey: '2026-09-03',
    exportedAt: new Date('2026-09-03T12:30:00Z'),
    recordCount: 2,
    startDateKey: '2026-09-03',
    targetWeight: '58.0',
    weightUnit: 'kg' as const,
  };
  const passphrase = 'synthetic flow test passphrase';
  await test('export: generate once, clear passphrases, retain preview on denied save, clean file on unmount', async () => {
    const pending = Promise.withResolvers<{ fileUri: string; summary: typeof summary }>();
    backupBoundary.generate = () => pending.promise;
    const hook = await mountHook(() => useExportBackupPage('ja'));
    await act(async () => {
      hook.current.setPassphrase(passphrase);
      hook.current.setConfirmation(passphrase);
    });
    equal(hook.current.canGenerate, true);
    await act(async () => {
      void hook.current.generateBackup();
      void hook.current.generateBackup();
    });
    equal(backupBoundary.calls, ['generate']);
    equal(hook.current.isGenerating, true);
    await act(async () => pending.resolve({ fileUri: 'file:///generated.png', summary }));
    equal(hook.current.passphrase, '');
    equal(hook.current.confirmation, '');
    equal(hook.current.generatedBackup?.fileUri, 'file:///generated.png');
    backupBoundary.save = async () => {
      throw new BackupError('permission-denied');
    };
    await act(async () => hook.current.saveBackup());
    equal(hook.current.errorCode, 'permission-denied');
    equal(hook.current.isSaved, false);
    equal(hook.current.generatedBackup?.fileUri, 'file:///generated.png');
    backupBoundary.save = async () => undefined;
    await act(async () => hook.current.saveBackup());
    equal(hook.current.isSaved, true);
    await hook.unmount();
    equal(backupBoundary.deleted.filter(Boolean), ['file:///generated.png']);
  });

  await test('export: generation finishing after unmount deletes its new temporary file', async () => {
    const pending = Promise.withResolvers<{ fileUri: string; summary: typeof summary }>();
    backupBoundary.generate = () => pending.promise;
    const hook = await mountHook(() => useExportBackupPage('en'));
    await act(async () => {
      hook.current.setPassphrase(passphrase);
      hook.current.setConfirmation(passphrase);
    });
    await act(async () => {
      void hook.current.generateBackup();
    });
    await hook.unmount();
    await act(async () => pending.resolve({ fileUri: 'file:///late.png', summary }));
    equal(backupBoundary.deleted.filter(Boolean), ['file:///late.png']);
  });

  await test('restore: selection cancellation preserves verification and restore is explicit and single', async () => {
    const verified = { snapshot: createTestBackup(), summary };
    backupBoundary.select = async () => ({
      fileName: 'test.png',
      height: 1365,
      width: 1024,
      uri: 'file:///selected.png',
    });
    backupBoundary.verify = async () => verified;
    const hook = await mountHook(() => useRestoreBackupPage('ja'));
    await act(async () => hook.current.restoreBackup());
    equal(backupBoundary.calls, []);
    await act(async () => hook.current.selectImage());
    await act(async () => hook.current.setPassphrase(passphrase));
    await act(async () => hook.current.verifyBackup());
    equal(hook.current.verifiedBackup, verified);
    equal(hook.current.passphrase, '');
    equal(backupBoundary.calls, ['select', 'verify']);
    backupBoundary.select = async () => null;
    await act(async () => hook.current.selectImage());
    equal(hook.current.verifiedBackup, verified);
    const pending = Promise.withResolvers<{ reminderReconciliationFailed: boolean }>();
    backupBoundary.restore = () => pending.promise;
    await act(async () => {
      void hook.current.restoreBackup();
      void hook.current.restoreBackup();
    });
    equal(hook.current.isRestoring, true);
    equal(backupBoundary.calls, ['select', 'verify', 'select', 'restore']);
    await act(async () => pending.resolve({ reminderReconciliationFailed: true }));
    equal(hook.current.restoreResult, { reminderReconciliationFailed: true });
    equal(hook.current.verifiedBackup, null);
  });

  await test('device clock: crosses local midnight, refreshes on foreground, and cleans its timer', async () => {
    const OriginalDate = globalThis.Date;
    const originalSetTimeout = globalThis.setTimeout;
    const originalClearTimeout = globalThis.clearTimeout;
    let instant = OriginalDate.parse('2026-09-03T14:59:59.950Z');
    let nextTimer = 0;
    const timers = new Map<number, { callback: () => void; delay: number }>();
    globalThis.Date = new Proxy(OriginalDate, {
      construct(target, args) {
        return Reflect.construct(target, args.length === 0 ? [instant] : args);
      },
      get(target, property, receiver) {
        return property === 'now' ? () => instant : Reflect.get(target, property, receiver);
      },
    });
    globalThis.setTimeout = ((callback: () => void, delay: number) => {
      const id = ++nextTimer;
      timers.set(id, { callback, delay });
      return id;
    }) as typeof setTimeout;
    globalThis.clearTimeout = ((id: number) => timers.delete(id)) as typeof clearTimeout;
    try {
      const hook = await mountHook(useCurrentDeviceTime);
      equal(hook.current.currentDate.getTime(), instant);
      equal(hook.current.timeZone, 'Asia/Tokyo');
      equal(
        [...timers.values()].map((timer) => timer.delay),
        [75],
      );
      equal(getRecordingDateKey(hook.current.currentDate, hook.current.timeZone), '2026-09-03');
      instant += 75;
      await act(async () => {
        const [id, timer] = [...timers.entries()][0];
        timers.delete(id);
        timer.callback();
      });
      equal(getRecordingDateKey(hook.current.currentDate, hook.current.timeZone), '2026-09-04');
      instant = OriginalDate.parse('2026-09-05T01:42:30.000Z');
      await act(async () => {
        for (const listener of appStateListeners) listener('background');
      });
      equal(hook.current.currentDate.getTime(), OriginalDate.parse('2026-09-03T15:00:00.025Z'));
      await act(async () => {
        for (const listener of appStateListeners) listener('active');
      });
      equal(hook.current.currentDate.getTime(), instant);
      equal(
        [...timers.values()].map((timer) => timer.delay),
        [30_025],
      );
      await hook.unmount();
      equal(timers.size, 0);
      equal(appStateListeners.size, 0);
    } finally {
      for (const cleanup of cleanups.splice(0)) await cleanup();
      globalThis.Date = OriginalDate;
      globalThis.setTimeout = originalSetTimeout;
      globalThis.clearTimeout = originalClearTimeout;
    }
  });

  const output = document.getElementById('results');
  if (output) {
    output.textContent = JSON.stringify(
      { passed: results.every((result) => result.passed), results },
      null,
      2,
    );
    output.dataset.complete = 'true';
  }
}

void run().catch((error: unknown) => {
  const output = document.getElementById('results');
  if (output) {
    output.textContent = String(error);
    output.dataset.complete = 'true';
  }
});
