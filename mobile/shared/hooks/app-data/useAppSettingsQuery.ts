import { useCallback } from 'react';

import { appDataRepository } from '@/infra/app-data/appDataRepository';
import type { AppDataChange, AppSettings } from '@/infra/app-data/appDataTypes';

import { type RepositoryQueryResult, useRepositoryQuery } from './useRepositoryQuery';

const shouldReloadSettings = (change: AppDataChange) =>
  change.type === 'all' || change.type === 'settings';

/** Reads settings for the calling screen; no values are supplied through React Context. */
export function useAppSettingsQuery(): RepositoryQueryResult<AppSettings> {
  const load = useCallback(() => appDataRepository.loadSettings(), []);

  return useRepositoryQuery({ load, shouldReload: shouldReloadSettings });
}
