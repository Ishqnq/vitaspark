/**
 * useUsageStats (§ Prompt PART 3) — drives per-app screen-time goals from real
 * UsageStatsManager data via the custom native module.
 *
 * PACKAGE_USAGE_STATS is special-access: we deep-link to system Settings, then
 * detect the grant on app foreground (no runtime popup, no live polling). The
 * data is a recent snapshot for "today" with the OS's ~20–30 min lag — refreshed
 * on foreground, never presented as a live counter. Stays on-device.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  isUsageStatsSupported,
  hasUsageAccess,
  openUsageAccessSettings,
  getUsageToday,
} from '../../modules/usage-stats';
import { appScreenTime } from '../data/mockData';

export type UsageStatus =
  | 'loading'
  | 'unsupported' // native module absent (web / Expo Go / old build)
  | 'needs-access' // supported, but "Usage access" not granted
  | 'ready';

export interface UseUsageStats {
  status: UsageStatus;
  /** appKey → foreground minutes today (rounded). Only meaningful when ready. */
  usageByKey: Record<string, number>;
  refresh: () => Promise<void>;
  openSettings: () => void;
}

const PACKAGES = appScreenTime.apps.map((a) => a.androidPackage);
const KEY_BY_PACKAGE: Record<string, string> = Object.fromEntries(
  appScreenTime.apps.map((a) => [a.androidPackage, a.key])
);

export function useUsageStats(): UseUsageStats {
  const [status, setStatus] = useState<UsageStatus>('loading');
  const [usageByKey, setUsageByKey] = useState<Record<string, number>>({});
  const busy = useRef(false);

  const evaluate = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (!isUsageStatsSupported) return setStatus('unsupported');
      if (!hasUsageAccess()) return setStatus('needs-access');
      const byPackage = await getUsageToday(PACKAGES);
      const byKey: Record<string, number> = {};
      for (const [pkg, minutes] of Object.entries(byPackage)) {
        byKey[KEY_BY_PACKAGE[pkg] ?? pkg] = Math.round(minutes);
      }
      setUsageByKey(byKey);
      setStatus('ready');
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    evaluate();
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      if (s === 'active') evaluate();
    });
    return () => sub.remove();
  }, [evaluate]);

  return { status, usageByKey, refresh: evaluate, openSettings: openUsageAccessSettings };
}
