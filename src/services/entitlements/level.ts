/**
 * Engagement LEVEL — a pure derivation of the authoritative ledger snapshot.
 *
 * GUARDRAIL (do not violate): the Level reflects ENGAGEMENT ONLY — days shown up
 * + total sparks earned over time. It is derived solely from integrity-critical,
 * server-authoritative ledger fields (`lifetimeEarned`, `showUpCount`) and NEVER
 * from health / mood / sleep / screen-time or any wellness data. Like sparks, it
 * is a "currency, not a score" — it must never read as a wellbeing grade.
 *
 * It lives behind the entitlements boundary (same boundary as the sparks balance)
 * so it reads authoritative totals and is not a separate source of truth. When a
 * real backend returns the ledger, this computes the same Level with no UI change.
 */
import { levelTiers } from '../../data/mockData';
import { EntitlementsSnapshot } from './types';

export interface EngagementLevel {
  /** Current level number (1-based). */
  level: number;
  /** Short tier name, e.g. "Consistent". */
  name: string;
  /** Total engagement XP. */
  xp: number;
  /** XP accumulated within the current level. */
  xpInLevel: number;
  /** XP span of the current level (from this level to the next). */
  xpForLevel: number;
  /** XP remaining to the next level (0 at max). */
  xpToNext: number;
  /** 0..1 progress toward the next level (1 at max). */
  progress: number;
  /** Name of the next tier, or null at the top. */
  nextName: string | null;
  /** True at the highest tier. */
  isMax: boolean;
}

/**
 * Engagement XP = total sparks earned over time + a small flat credit per day
 * shown up (so consistent presence counts even when individual earns are small).
 * Monotonic — spending sparks never lowers it.
 */
export function engagementXp(snap: EntitlementsSnapshot): number {
  const earned = Math.max(0, snap.lifetimeEarned || 0);
  const days = Math.max(0, snap.showUpCount || 0);
  return Math.round(earned + days * 10);
}

export function computeEngagementLevel(snap: EntitlementsSnapshot): EngagementLevel {
  const xp = engagementXp(snap);
  // Find the highest tier whose threshold we've reached.
  let idx = 0;
  for (let i = 0; i < levelTiers.length; i++) {
    if (xp >= levelTiers[i].minXp) idx = i;
  }
  const tier = levelTiers[idx];
  const next = levelTiers[idx + 1] ?? null;
  const isMax = !next;

  const xpInLevel = xp - tier.minXp;
  const xpForLevel = next ? next.minXp - tier.minXp : xpInLevel || 1;
  const progress = isMax ? 1 : Math.min(Math.max(xpInLevel / xpForLevel, 0), 1);
  const xpToNext = next ? Math.max(next.minXp - xp, 0) : 0;

  return {
    level: tier.level,
    name: tier.name,
    xp,
    xpInLevel,
    xpForLevel,
    xpToNext,
    progress,
    nextName: next ? next.name : null,
    isMax,
  };
}
