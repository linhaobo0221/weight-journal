import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppLanguagePreference, AppSettings } from '@/infra/app-data/appDataTypes';

import {
  cancelReminderNotification,
  configureReminderNotificationChannel,
  getReminderNotificationPermissionState,
  requestReminderNotificationPermission,
  scheduleReminderNotification,
} from './expoReminderNotificationAdapter';
import { reminderService } from './reminderService';

vi.mock('@/infra/app-data/appDataRepository', () => ({
  appDataRepository: {
    completeOnboarding: vi.fn(),
    loadSettings: vi.fn(),
    saveReminderPreference: vi.fn(),
  },
}));
vi.mock('./expoReminderNotificationAdapter', () => ({
  cancelReminderNotification: vi.fn(),
  configureReminderNotificationChannel: vi.fn(),
  configureReminderNotificationPresentation: vi.fn(),
  consumeInitialReminderNotificationOpen: vi.fn(),
  getReminderNotificationPermissionState: vi.fn(),
  requestReminderNotificationPermission: vi.fn(),
  scheduleReminderNotification: vi.fn(),
  subscribeToReminderNotificationOpen: vi.fn(),
}));

function settings(languagePreference: AppLanguagePreference): AppSettings {
  return {
    heightCm: null,
    languagePreference,
    eveningReminderEnabled: true,
    eveningReminderTime: '21:30',
    morningReminderEnabled: true,
    morningReminderTime: '07:00',
    onboardingCompleted: true,
    targetWeight: null,
    weightUnit: 'kg',
  };
}

beforeEach(() => {
  vi.mocked(getReminderNotificationPermissionState).mockResolvedValue('granted');
  vi.mocked(requestReminderNotificationPermission).mockResolvedValue('granted');
  vi.mocked(appDataRepository.loadSettings).mockResolvedValue(settings('en'));
});

describe('reminder reconciliation after language changes and restore', () => {
  it.each([
    { preference: 'en', system: 'ja', locale: 'en', title: 'Morning Weight' },
    { preference: 'ja', system: 'en', locale: 'ja', title: '朝の体重記録' },
    { preference: 'system', system: 'zh', locale: 'zh-CN', title: '晨间体重记录' },
  ] as const)(
    'uses persisted $preference with device language $system',
    async ({ preference, system, locale, title }) => {
      vi.mocked(appDataRepository.loadSettings).mockResolvedValue(settings(preference));

      await reminderService.reconcile(system);

      expect(configureReminderNotificationChannel).toHaveBeenCalledWith(locale);
      expect(scheduleReminderNotification).toHaveBeenCalledWith({
        content: { title, body: expect.any(String) },
        hour: 7,
        minute: 0,
        period: 'morning',
      });
      expect(scheduleReminderNotification).toHaveBeenCalledTimes(2);
      expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
      expect(appDataRepository.saveReminderPreference).not.toHaveBeenCalled();
    },
  );

  it('reads the restored preference again rather than reusing the previously resolved locale', async () => {
    vi.mocked(appDataRepository.loadSettings)
      .mockResolvedValueOnce(settings('en'))
      .mockResolvedValueOnce(settings('system'));
    await reminderService.reconcile('ja');
    await reminderService.reconcile('ja');
    expect(scheduleReminderNotification).toHaveBeenLastCalledWith(
      expect.objectContaining({
        content: { title: '夜の体重記録', body: expect.any(String) },
        period: 'evening',
      }),
    );
    expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
  });

  it('does not request notification permission when changing language before onboarding', async () => {
    vi.mocked(appDataRepository.loadSettings).mockResolvedValue({
      ...settings('en'),
      onboardingCompleted: false,
    });
    await reminderService.reconcile('ja');
    expect(cancelReminderNotification).toHaveBeenCalledTimes(2);
    expect(scheduleReminderNotification).not.toHaveBeenCalled();
    expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
    expect(getReminderNotificationPermissionState).not.toHaveBeenCalled();
  });
});

describe('reminder mutations and failure recovery', () => {
  it('cancels before persisting a disabled preference without asking for permission', async () => {
    const events: string[] = [];
    vi.mocked(cancelReminderNotification).mockImplementation(async () => {
      events.push('cancel');
    });
    vi.mocked(appDataRepository.saveReminderPreference).mockImplementation(
      async (_period, input) => {
        events.push('persist');
        return input;
      },
    );
    expect(
      await reminderService.setReminderEnabled({ enabled: false, locale: 'en', period: 'morning' }),
    ).toEqual({ enabled: false, permissionState: null });
    expect(events).toEqual(['cancel', 'persist']);
    expect(appDataRepository.saveReminderPreference).toHaveBeenCalledWith('morning', {
      enabled: false,
      reminderTime: '07:00',
    });
    expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
  });

  it('creates the schedule before persisting an enabled preference', async () => {
    const events: string[] = [];
    vi.mocked(requestReminderNotificationPermission).mockImplementation(async () => {
      events.push('permission');
      return 'granted';
    });
    vi.mocked(scheduleReminderNotification).mockImplementation(async () => {
      events.push('schedule');
    });
    vi.mocked(appDataRepository.saveReminderPreference).mockImplementation(
      async (_period, input) => {
        events.push('persist');
        return input;
      },
    );
    expect(
      await reminderService.setReminderEnabled({ enabled: true, locale: 'en', period: 'evening' }),
    ).toEqual({ enabled: true, permissionState: 'granted' });
    expect(events).toEqual(['permission', 'schedule', 'persist']);
    expect(scheduleReminderNotification).toHaveBeenCalledWith(
      expect.objectContaining({ hour: 21, minute: 30, period: 'evening' }),
    );
  });

  it('keeps the selected time but persists disabled when permission is denied', async () => {
    vi.mocked(requestReminderNotificationPermission).mockResolvedValue('denied');
    expect(
      await reminderService.saveReminderTime({
        locale: 'en',
        period: 'morning',
        reminderTime: ' 08:15 ',
      }),
    ).toEqual({ permissionState: 'denied', reminderTime: '08:15' });
    expect(cancelReminderNotification).toHaveBeenCalledWith('morning');
    expect(scheduleReminderNotification).not.toHaveBeenCalled();
    expect(appDataRepository.saveReminderPreference).toHaveBeenCalledWith('morning', {
      enabled: false,
      reminderTime: '08:15',
    });
  });

  it.each([
    { onboardingCompleted: false, morningReminderEnabled: true },
    { onboardingCompleted: true, morningReminderEnabled: false },
  ])('saves a time without permission or scheduling for %j', async (override) => {
    vi.mocked(appDataRepository.loadSettings).mockResolvedValue({ ...settings('en'), ...override });
    await reminderService.saveReminderTime({
      locale: 'en',
      period: 'morning',
      reminderTime: '08:15',
    });
    expect(appDataRepository.saveReminderPreference).toHaveBeenCalledWith('morning', {
      enabled: override.morningReminderEnabled,
      reminderTime: '08:15',
    });
    expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
    expect(scheduleReminderNotification).not.toHaveBeenCalled();
  });

  it('restores the persisted schedule if saving a new time fails after scheduling', async () => {
    const failure = new Error('Injected persistence failure');
    vi.mocked(appDataRepository.saveReminderPreference).mockRejectedValueOnce(failure);
    await expect(
      reminderService.saveReminderTime({ locale: 'en', period: 'morning', reminderTime: '08:15' }),
    ).rejects.toBe(failure);
    expect(
      vi
        .mocked(scheduleReminderNotification)
        .mock.calls.map(([input]) => [input.hour, input.minute]),
    ).toEqual([
      [8, 15],
      [7, 0],
    ]);
    expect(appDataRepository.saveReminderPreference).toHaveBeenCalledOnce();
    expect(requestReminderNotificationPermission).toHaveBeenCalledOnce();
  });

  it('cancels a failed enable operation when the prior persisted preference was disabled', async () => {
    vi.mocked(appDataRepository.loadSettings).mockResolvedValue({
      ...settings('en'),
      morningReminderEnabled: false,
    });
    vi.mocked(scheduleReminderNotification).mockRejectedValueOnce(
      new Error('Injected scheduler failure'),
    );
    await expect(
      reminderService.setReminderEnabled({ enabled: true, locale: 'en', period: 'morning' }),
    ).rejects.toThrow('Injected scheduler failure');
    expect(cancelReminderNotification).toHaveBeenCalledWith('morning');
    expect(appDataRepository.saveReminderPreference).not.toHaveBeenCalled();
  });

  it('preserves both errors when persistence and schedule restoration fail', async () => {
    const savingError = new Error('Injected persistence failure');
    const restoringError = new Error('Injected restoration failure');
    vi.mocked(appDataRepository.saveReminderPreference).mockRejectedValueOnce(savingError);
    vi.mocked(scheduleReminderNotification)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(restoringError);
    await expect(
      reminderService.saveReminderTime({ locale: 'en', period: 'morning', reminderTime: '08:15' }),
    ).rejects.toMatchObject({ errors: [savingError, restoringError] });
  });

  it('serializes mutations and continues after a rejected operation', async () => {
    const permission = Promise.withResolvers<'granted'>();
    vi.mocked(requestReminderNotificationPermission).mockReturnValueOnce(permission.promise);
    vi.mocked(appDataRepository.saveReminderPreference).mockRejectedValueOnce(
      new Error('Injected persistence failure'),
    );
    const first = reminderService.setReminderEnabled({
      enabled: true,
      locale: 'en',
      period: 'morning',
    });
    const firstResult = expect(first).rejects.toThrow('Injected persistence failure');
    const second = reminderService.setReminderEnabled({
      enabled: false,
      locale: 'en',
      period: 'evening',
    });
    await vi.waitFor(() => expect(requestReminderNotificationPermission).toHaveBeenCalledOnce());
    expect(appDataRepository.loadSettings).toHaveBeenCalledOnce();
    permission.resolve('granted');
    await firstResult;
    expect(await second).toEqual({ enabled: false, permissionState: null });
    expect(appDataRepository.loadSettings).toHaveBeenCalledTimes(2);
    expect(appDataRepository.saveReminderPreference).toHaveBeenLastCalledWith('evening', {
      enabled: false,
      reminderTime: '21:30',
    });
  });

  it('reconciles revoked permission without prompts and disables both persisted switches', async () => {
    vi.mocked(getReminderNotificationPermissionState).mockResolvedValue('denied');
    await reminderService.reconcile('en');
    expect(vi.mocked(cancelReminderNotification).mock.calls).toEqual([['morning'], ['evening']]);
    expect(vi.mocked(appDataRepository.saveReminderPreference).mock.calls).toEqual([
      ['morning', { enabled: false, reminderTime: '07:00' }],
      ['evening', { enabled: false, reminderTime: '21:30' }],
    ]);
    expect(requestReminderNotificationPermission).not.toHaveBeenCalled();
  });

  it('completes onboarding with both reminders off when permission is denied', async () => {
    vi.mocked(requestReminderNotificationPermission).mockResolvedValue('denied');
    const result = await reminderService.completeOnboarding({
      locale: 'en',
      reminderPreferences: { morningReminderEnabled: true, eveningReminderEnabled: true },
    });
    expect(result).toEqual({
      morningReminderEnabled: false,
      eveningReminderEnabled: false,
      permissionState: 'denied',
    });
    expect(requestReminderNotificationPermission).toHaveBeenCalledOnce();
    expect(appDataRepository.completeOnboarding).toHaveBeenCalledWith({
      morningReminderEnabled: false,
      eveningReminderEnabled: false,
    });
    expect(scheduleReminderNotification).not.toHaveBeenCalled();
  });

  it('rolls back both schedules if onboarding persistence fails', async () => {
    vi.mocked(appDataRepository.loadSettings).mockResolvedValue({
      ...settings('en'),
      onboardingCompleted: false,
    });
    vi.mocked(appDataRepository.completeOnboarding).mockRejectedValue(
      new Error('Injected onboarding failure'),
    );
    await expect(
      reminderService.completeOnboarding({
        locale: 'en',
        reminderPreferences: { morningReminderEnabled: true, eveningReminderEnabled: true },
      }),
    ).rejects.toThrow('Injected onboarding failure');
    expect(scheduleReminderNotification).toHaveBeenCalledTimes(2);
    expect(vi.mocked(cancelReminderNotification).mock.calls).toEqual([['morning'], ['evening']]);
  });
});
