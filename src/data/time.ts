/** Date keys shared by the streak logic (state) and the earn UIs (screens). */

/** Local calendar day, e.g. '2026-06-12'. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Monday-based rolling-week key (used for the weekly grace-day budget). */
export function weekKey(d: Date = new Date()): string {
  const dow = (d.getDay() + 6) % 7; // 0 = Monday
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
  return dayKey(monday);
}

/** Whole-day difference between two day keys (a - b). */
export function diffDays(aKey: string, bKey: string): number {
  const a = new Date(`${aKey}T00:00:00`);
  const b = new Date(`${bKey}T00:00:00`);
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}
