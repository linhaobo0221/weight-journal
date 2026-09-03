import type { AppDataChange, CompleteOnboardingInput } from '@/infra/app-data/appDataTypes';

export const navigation = {
  calls: [] as { action: string; destination?: unknown }[],
  hasBack: true,
  back() {
    navigation.calls.push({ action: 'back' });
  },
  canGoBack() {
    return navigation.hasBack;
  },
  push(destination: unknown) {
    navigation.calls.push({ action: 'push', destination });
  },
  replace(destination: unknown) {
    navigation.calls.push({ action: 'replace', destination });
  },
};

export function useRouter() {
  return navigation;
}

export const appStateListeners = new Set<(state: string) => void>();
export const AppState = {
  addEventListener(_event: string, listener: (state: string) => void) {
    appStateListeners.add(listener);
    return { remove: () => appStateListeners.delete(listener) };
  },
};

const calendars = [{ timeZone: 'Asia/Tokyo' }];
export function useCalendars() {
  return calendars;
}

export function useLocales() {
  return [{ languageCode: 'en' }];
}
export const feedback: string[] = [];
export const Alert = {
  alert(title: string) {
    feedback.push(title);
  },
};
export const Linking = { openSettings: async () => undefined };
export const Platform = { OS: 'ios' };

export const backend = {
  calls: [] as { method: string; value: unknown }[],
  listeners: new Set<(change: AppDataChange) => void>(),
  save: async (_method: string, _value: unknown): Promise<void> => undefined,
  reconcile: async (_language: string | null): Promise<void> => undefined,
  reset() {
    backend.calls = [];
    backend.save = async () => undefined;
    backend.reconcile = async () => undefined;
    navigation.calls = [];
    navigation.hasBack = true;
    feedback.length = 0;
  },
};

async function save<Value>(method: string, value: Value): Promise<Value> {
  backend.calls.push({ method, value });
  await backend.save(method, value);
  return value;
}

export const appDataRepository = {
  deleteDayRecords: (dateKey: string) => save('delete', dateKey),
  saveHeightCm: (value: string | null) => save('height', value),
  saveLanguagePreference: (value: string) => save('language', value),
  saveTargetWeight: (value: string) => save('goal', value),
  saveWeightUnit: (value: string) => save('unit', value),
  subscribe(listener: (change: AppDataChange) => void) {
    backend.listeners.add(listener);
    return () => {
      backend.listeners.delete(listener);
    };
  },
};

export const reminderService = {
  async saveReminderTime(input: { locale: string; period: string; reminderTime: string }) {
    await save('reminderTime', input);
    return { permissionState: null, reminderTime: input.reminderTime };
  },
  async completeOnboarding(input: {
    locale: string;
    reminderPreferences: CompleteOnboardingInput;
  }) {
    await save('onboarding', input);
    return { ...input.reminderPreferences, permissionState: null };
  },
  async reconcile(language: string | null) {
    backend.calls.push({ method: 'reconcile', value: language });
    await backend.reconcile(language);
  },
};
