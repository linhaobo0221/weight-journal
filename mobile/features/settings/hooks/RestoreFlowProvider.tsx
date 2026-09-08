import { createContext, type PropsWithChildren, use, useEffect, useState } from 'react';
import { useAppSettings } from '@/features/settings/hooks/AppSettingsProvider';
import { initialRestoreState, type RestoreState } from '@/features/settings/model/restoreBackup';
import { RestoreSession } from '@/features/settings/use-cases/RestoreSession';

type RestoreContextValue = Readonly<{ state: RestoreState; session: RestoreSession }>;

const RestoreContext = createContext<RestoreContextValue | null>(null);

export function RestoreFlowProvider({ children }: PropsWithChildren) {
  const { reloadSettings } = useAppSettings();

  const [session] = useState(() => new RestoreSession(reloadSettings));
  const [state, setState] = useState(initialRestoreState);

  useEffect(() => session.subscribe(setState), [session]);

  return <RestoreContext value={{ state, session }}>{children}</RestoreContext>;
}

export function useRestoreFlow(): RestoreContextValue {
  const context = use(RestoreContext);

  if (!context) {
    throw new Error('RESTORE_FLOW_PROVIDER_REQUIRED');
  }

  return context;
}
