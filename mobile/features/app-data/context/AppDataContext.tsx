import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { appDataRepository } from '@/features/app-data/data/appDataRepository';
import { useRecordingDateKey } from '@/features/app-data/hooks/useRecordingDateKey';
import type {
  AppBootstrapSnapshot,
  AppSettings,
  AppWeightRecord,
  CompleteOnboardingInput,
  SaveWeightRecordInput,
} from '@/features/app-data/types';

type AppDataLoadingState = {
  status: 'loading';
};

type AppDataErrorState = {
  error: Error;
  retry: () => void;
  status: 'error';
};

export type AppDataReadyState = AppBootstrapSnapshot & {
  completeOnboarding: (input: CompleteOnboardingInput) => Promise<void>;
  saveTargetWeight: (targetWeight: string) => Promise<void>;
  saveWeightRecord: (input: SaveWeightRecordInput) => Promise<AppWeightRecord>;
  status: 'ready';
};

export type AppDataState = AppDataErrorState | AppDataLoadingState | AppDataReadyState;

const AppDataContext = createContext<AppDataState | null>(null);

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error('Unable to load local app data');
}

function copySettings(settings: AppSettings): AppSettings {
  return { ...settings };
}

/** Coordinates the bounded local settings and current recording-day snapshot. */
export function AppDataProvider({ children }: PropsWithChildren) {
  const { dateKey } = useRecordingDateKey();
  const [bootstrapRevision, setBootstrapRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<AppBootstrapSnapshot | null>(null);
  const [bootstrapError, setBootstrapError] = useState<Error | null>(null);
  const activeBootstrapRequest = useRef('');

  useEffect(() => {
    const requestId = `${dateKey}:${bootstrapRevision}`;
    activeBootstrapRequest.current = requestId;
    setBootstrapError(null);

    void appDataRepository.bootstrap(dateKey).then(
      (nextSnapshot) => {
        if (activeBootstrapRequest.current === requestId) {
          setSnapshot(nextSnapshot);
        }
      },
      (error: unknown) => {
        if (activeBootstrapRequest.current === requestId) {
          setBootstrapError(toError(error));
        }
      },
    );
  }, [bootstrapRevision, dateKey]);

  const retry = useCallback(() => {
    setBootstrapRevision((currentRevision) => currentRevision + 1);
  }, []);

  const completeOnboarding = useCallback(async (input: CompleteOnboardingInput) => {
    await appDataRepository.completeOnboarding(input);
    setSnapshot((currentSnapshot) =>
      currentSnapshot
        ? {
            ...currentSnapshot,
            settings: {
              ...currentSnapshot.settings,
              ...input,
              onboardingCompleted: true,
            },
          }
        : currentSnapshot,
    );
  }, []);

  const saveTargetWeight = useCallback(async (targetWeight: string) => {
    const normalizedTargetWeight = await appDataRepository.saveTargetWeight(targetWeight);
    setSnapshot((currentSnapshot) =>
      currentSnapshot
        ? {
            ...currentSnapshot,
            settings: {
              ...currentSnapshot.settings,
              targetWeight: normalizedTargetWeight,
            },
          }
        : currentSnapshot,
    );
  }, []);

  const saveWeightRecord = useCallback(async (input: SaveWeightRecordInput) => {
    const savedRecord = await appDataRepository.saveWeightRecord(input);

    setSnapshot((currentSnapshot) => {
      if (!currentSnapshot || currentSnapshot.dayRecords.dateKey !== input.dateKey) {
        return currentSnapshot;
      }

      return {
        ...currentSnapshot,
        dayRecords: {
          ...currentSnapshot.dayRecords,
          [input.period === 'morning' ? 'morningRecord' : 'eveningRecord']: savedRecord,
        },
      };
    });

    return savedRecord;
  }, []);

  const value = useMemo<AppDataState>(() => {
    if (bootstrapError) {
      return { error: bootstrapError, retry, status: 'error' };
    }

    if (!snapshot) {
      return { status: 'loading' };
    }

    return {
      completeOnboarding,
      dayRecords: snapshot.dayRecords,
      saveTargetWeight,
      saveWeightRecord,
      settings: copySettings(snapshot.settings),
      status: 'ready',
    };
  }, [bootstrapError, completeOnboarding, retry, saveTargetWeight, saveWeightRecord, snapshot]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataState {
  const value = useContext(AppDataContext);

  if (!value) {
    throw new Error('useAppData must be used within AppDataProvider');
  }

  return value;
}

export function useReadyAppData(): AppDataReadyState {
  const value = useAppData();

  if (value.status !== 'ready') {
    throw new Error('Local app data is not ready');
  }

  return value;
}
