/**
 * useHealthConnect (§ Prompt PART 2) — drives the Physical realm from real
 * Health Connect data with honest states. Refreshes on app foreground (the data
 * is a recent snapshot, not a live counter).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  getAvailability,
  hasPermissions,
  requestPermissions,
  readToday,
  openSettings,
  PhysicalToday,
} from '../services/health/healthConnect';

export type HealthStatus =
  | 'loading'
  | 'unavailable' // Health Connect not installed / not supported
  | 'update-required' // provider needs an update
  | 'needs-permission' // available, but read access not yet granted
  | 'no-data' // granted, but no source is feeding records
  | 'ready';

export interface UseHealthConnect {
  status: HealthStatus;
  data: PhysicalToday | null;
  refresh: () => Promise<void>;
  requestAccess: () => Promise<void>;
  openHealthConnect: () => Promise<void>;
}

export function useHealthConnect(): UseHealthConnect {
  const [status, setStatus] = useState<HealthStatus>('loading');
  const [data, setData] = useState<PhysicalToday | null>(null);
  const busy = useRef(false);

  const evaluate = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const avail = await getAvailability();
      if (avail === 'unavailable') return setStatus('unavailable');
      if (avail === 'update-required') return setStatus('update-required');
      if (!(await hasPermissions())) return setStatus('needs-permission');
      const today = await readToday();
      setData(today);
      setStatus(today.hasAnyData ? 'ready' : 'no-data');
    } finally {
      busy.current = false;
    }
  }, []);

  // Initial check + refresh whenever the app returns to the foreground.
  useEffect(() => {
    evaluate();
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      if (s === 'active') evaluate();
    });
    return () => sub.remove();
  }, [evaluate]);

  const requestAccess = useCallback(async () => {
    const granted = await requestPermissions();
    if (granted) await evaluate();
    else setStatus((prev) => (prev === 'loading' ? 'needs-permission' : prev));
  }, [evaluate]);

  return { status, data, refresh: evaluate, requestAccess, openHealthConnect: openSettings };
}
