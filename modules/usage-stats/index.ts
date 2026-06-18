/**
 * JS API for the custom UsageStats native module (§ Prompt PART 3).
 *
 * `requireOptionalNativeModule` returns null when the native module isn't present
 * (Expo Go, web, iOS, or a build that predates this module) so the app degrades
 * gracefully to an honest "not available" state instead of crashing.
 */
import { requireOptionalNativeModule } from 'expo-modules-core';

interface UsageStatsNative {
  /** True once the user has granted "Usage access" in system Settings. */
  hasUsageAccess(): boolean;
  /** Deep-link to Settings → Usage access. */
  openUsageAccessSettings(): void;
  /** { packageName: foregroundMinutesToday } for the requested packages. */
  getUsageToday(packages: string[]): Promise<Record<string, number>>;
}

const Native = requireOptionalNativeModule<UsageStatsNative>('UsageStats');

/** Whether the native module is linked (i.e. running a dev/prod build on Android). */
export const isUsageStatsSupported = Native != null;

export function hasUsageAccess(): boolean {
  return Native?.hasUsageAccess() ?? false;
}

export function openUsageAccessSettings(): void {
  Native?.openUsageAccessSettings();
}

export async function getUsageToday(packages: string[]): Promise<Record<string, number>> {
  if (!Native) return {};
  try {
    return await Native.getUsageToday(packages);
  } catch {
    return {};
  }
}
