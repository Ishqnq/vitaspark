/**
 * The entitlements/ledger boundary (§ Prompt PART 0).
 *
 * Import `entitlements` (the singleton) and the types from here. Swapping the
 * local stub for a real HTTP backend = replace `entitlements` with an
 * implementation of `EntitlementsService`; nothing else changes.
 */
export * from './types';
export { entitlements, LocalEntitlementsService } from './LocalEntitlementsService';
export { computeEngagementLevel, engagementXp } from './level';
export type { EngagementLevel } from './level';
