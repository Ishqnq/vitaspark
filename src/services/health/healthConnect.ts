/**
 * Health Connect wrapper (§ Prompt PART 2) — real Physical-realm data.
 *
 * Reads TODAY's snapshot (steps, resting/avg heart rate, last-night sleep, active
 * calories) from Health Connect via react-native-health-connect. This is a recent
 * SNAPSHOT, not a live stream — the UI labels it "today"/recent and refreshes on
 * app foreground, never implies a running counter.
 *
 * PRIVACY: this data stays on-device. It is read for local display/insights only
 * and never enters the entitlements ledger or leaves the device here.
 *
 * Android-only. Every call is gated on Platform.OS so the web/iOS dev paths don't
 * crash (the native module is unimplemented off Android).
 */
import { Linking, Platform } from 'react-native';
import {
  initialize,
  getSdkStatus,
  requestPermission,
  getGrantedPermissions,
  readRecords,
  openHealthConnectSettings,
  SdkAvailabilityStatus,
  type Permission,
} from 'react-native-health-connect';

/** Health Connect provider package — used for the Play Store install deep-link. */
const HEALTH_CONNECT_PACKAGE = 'com.google.android.apps.healthdata';

export type HealthAvailability = 'available' | 'update-required' | 'unavailable';

export interface PhysicalToday {
  steps: number | null;
  /** Average bpm across today's heart-rate samples. */
  heartRate: number | null;
  /** Hours of the most recent sleep session(s) ending in the last ~18h. */
  sleepHours: number | null;
  /** Active calories (kcal) burned today. */
  activeCalories: number | null;
  /** True if Health Connect returned ANY record — distinguishes "no source
   *  feeding data" from a genuine zero. Drives the honest empty state. */
  hasAnyData: boolean;
}

/** The four read permissions this realm requests (§ Prompt PART 2). */
export const HEALTH_READ_PERMISSIONS: Permission[] = [
  { accessType: 'read', recordType: 'Steps' },
  { accessType: 'read', recordType: 'HeartRate' },
  { accessType: 'read', recordType: 'SleepSession' },
  { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
];

const isAndroid = Platform.OS === 'android';

function startOfToday(): Date {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

/** Whether Health Connect is installed/usable on this device. */
export async function getAvailability(): Promise<HealthAvailability> {
  if (!isAndroid) return 'unavailable';
  try {
    const status = await getSdkStatus();
    if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available';
    if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'update-required';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

/** Have all four read permissions already been granted? */
export async function hasPermissions(): Promise<boolean> {
  if (!isAndroid) return false;
  try {
    if (!(await initialize())) return false;
    const granted = await getGrantedPermissions();
    return HEALTH_READ_PERMISSIONS.every((p) =>
      granted.some((g: any) => g.recordType === p.recordType && g.accessType === 'read')
    );
  } catch {
    return false;
  }
}

/** Request the four read permissions. Returns true if all were granted. */
export async function requestPermissions(): Promise<boolean> {
  if (!isAndroid) return false;
  try {
    if (!(await initialize())) return false;
    await requestPermission(HEALTH_READ_PERMISSIONS);
    return hasPermissions();
  } catch {
    return false;
  }
}

/** Send the user to install / update Health Connect on the Play Store. JS-side
 *  deep-link (Linking) so a missing handler is a catchable error, never a crash. */
async function openPlayStore(): Promise<void> {
  const market = `market://details?id=${HEALTH_CONNECT_PACKAGE}`;
  const web = `https://play.google.com/store/apps/details?id=${HEALTH_CONNECT_PACKAGE}`;
  try {
    await Linking.openURL(market);
  } catch {
    try {
      await Linking.openURL(web);
    } catch {
      /* no-op — nothing safe left to try */
    }
  }
}

/** Open the right destination depending on availability, WITHOUT crashing:
 *  - provider present  → its in-app settings (to connect/manage a source)
 *  - absent / outdated → Play Store to install/update it (native settings Intent
 *    would otherwise throw ActivityNotFoundException on the main thread → crash). */
export async function openSettings(): Promise<void> {
  if (!isAndroid) return;
  try {
    if ((await getAvailability()) === 'available') {
      // Provider is installed — its settings Intent resolves, so this is safe.
      openHealthConnectSettings();
    } else {
      await openPlayStore();
    }
  } catch {
    // Any failure (incl. a throwing native settings Intent) falls back to the store.
    await openPlayStore();
  }
}

/** Read today's Physical snapshot. Returns nulls (not fake zeros) when a metric
 *  has no records, so the UI can show an honest "connect a source" state. */
export async function readToday(): Promise<PhysicalToday> {
  const empty: PhysicalToday = { steps: null, heartRate: null, sleepHours: null, activeCalories: null, hasAnyData: false };
  if (!isAndroid) return empty;
  try {
    if (!(await initialize())) return empty;
  } catch {
    return empty;
  }

  const now = new Date().toISOString();
  const todayStart = startOfToday().toISOString();
  const last18h = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
  const todayRange = { operator: 'between', startTime: todayStart, endTime: now } as const;

  let hasAnyData = false;
  const out: PhysicalToday = { ...empty };

  // Steps — sum of counts today.
  try {
    const { records } = await readRecords('Steps', { timeRangeFilter: todayRange });
    if (records.length) {
      hasAnyData = true;
      out.steps = records.reduce((s, r) => s + (r.count ?? 0), 0);
    }
  } catch {
    /* permission for this type may be absent — leave null */
  }

  // Active calories — sum of kcal today.
  try {
    const { records } = await readRecords('ActiveCaloriesBurned', { timeRangeFilter: todayRange });
    if (records.length) {
      hasAnyData = true;
      out.activeCalories = Math.round(records.reduce((s, r) => s + (r.energy?.inKilocalories ?? 0), 0));
    }
  } catch {
    /* leave null */
  }

  // Heart rate — average bpm across today's samples.
  try {
    const { records } = await readRecords('HeartRate', { timeRangeFilter: todayRange });
    const samples = records.flatMap((r) => r.samples ?? []);
    if (samples.length) {
      hasAnyData = true;
      out.heartRate = Math.round(samples.reduce((s, x) => s + x.beatsPerMinute, 0) / samples.length);
    }
  } catch {
    /* leave null */
  }

  // Sleep — total hours of session(s) ending in the last ~18h ("last night").
  try {
    const { records } = await readRecords('SleepSession', {
      timeRangeFilter: { operator: 'between', startTime: last18h, endTime: now },
    });
    if (records.length) {
      hasAnyData = true;
      const ms = records.reduce((s, r) => s + (new Date(r.endTime).getTime() - new Date(r.startTime).getTime()), 0);
      out.sleepHours = Math.round((ms / 3_600_000) * 10) / 10;
    }
  } catch {
    /* leave null */
  }

  out.hasAnyData = hasAnyData;
  return out;
}
