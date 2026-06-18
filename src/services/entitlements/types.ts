/**
 * Entitlements / ledger data contracts (§ Prompt PART 0 — architecture integrity).
 *
 * These are the REAL contracts a server-authoritative backend would expose. The
 * value/entitlement state (sparks balance, earn events, streak + grace, daily
 * bonus, premium tier, report unlocks) is owned ONLY by the entitlements service
 * — never by editable UI state, AsyncStorage the UI can touch, or the device
 * clock. The service is the single writer; screens read a mirrored snapshot.
 *
 * For this pass the implementation is a LOCAL STUB (`LocalEntitlementsService`)
 * that stands in for the server. Every place the stub cannot truly enforce an
 * invariant without a server (chiefly: trusting the device clock) is marked
 * `SERVER-STUB:` so the real backend work is obvious.
 *
 * Privacy: NONE of these fields are raw wellness data. Health, mood, journal and
 * per-app screen-time detail STAY ON-DEVICE and never enter the ledger. Only the
 * integrity-critical ledger lives behind this (server) boundary.
 */

import { MilestoneId } from '../../data/mockData';

export type Tier = 'free' | 'premium';
export type CreditKind = 'showup' | 'goal' | 'spend' | 'bonus';

/** A single entry in the spark ledger. `amount` is + earn / − spend. */
export interface CreditEvent {
  id: string;
  label: string;
  amount: number;
  kind: CreditKind;
  dateLabel: string;
}

export interface StreakSnapshot {
  count: number;
  lastActiveDay: string | null; // dayKey 'YYYY-MM-DD'
  graceWeekKey: string | null;
  graceUsed: number;
}

export interface DailyBonusSnapshot {
  /** Server-day key of the last claim, or null if never claimed. */
  lastClaimedDay: string | null;
}

export interface MilestoneRecord {
  reached: boolean;
  dateLabel?: string;
}

/**
 * The authoritative snapshot the server would return. The UI mirrors this for
 * rendering but must never treat its own copy as the source of truth for value.
 */
export interface EntitlementsSnapshot {
  credits: number;
  /**
   * Lifetime sparks EARNED (monotonic — only positive earns add to it; spends
   * never reduce it). This is the authoritative engagement total the Engagement
   * Level is derived from, so the Level never goes down when sparks are spent.
   * Engagement only — NEVER derived from health/mood/sleep/screen-time data.
   */
  lifetimeEarned: number;
  creditHistory: CreditEvent[];
  /** Day-scoped idempotency keys, e.g. '2026-06-13:mood' or '2026-06-13:goal:steps'. */
  earnedKeys: string[];
  streak: StreakSnapshot;
  tier: Tier;
  dailyBonus: DailyBonusSnapshot;
  /** Free (Basic) daily Ask limit accounting. */
  askUsage: { day: string; count: number };
  /** Count of distinct days the user has shown up (for milestones). */
  showUpCount: number;
  /** Count of in-depth reports unlocked (for the first-report milestone). */
  reportUnlocks: number;
  milestones: Partial<Record<MilestoneId, MilestoneRecord>>;
  /**
   * SERVER-STUB: highest day-key the ledger has ever observed. Used to resist a
   * naive BACKWARD device-clock change (re-claiming the daily bonus / regaming a
   * streak by setting the clock to the past). A forward clock jump cannot be
   * defended locally — only the real server's clock can. See LocalEntitlementsService.
   */
  highWaterDay: string | null;
}

export type LedgerFailureReason =
  | 'insufficient' // not enough sparks to spend
  | 'already_earned' // idempotent earn already applied today
  | 'already_claimed' // daily bonus already taken today
  | 'clock_rollback' // SERVER-STUB: device clock moved backwards
  | 'invalid';

/** Result of any mutating ledger op. Always returns the new authoritative snapshot. */
export interface LedgerResult {
  ok: boolean;
  reason?: LedgerFailureReason;
  snapshot: EntitlementsSnapshot;
  /** Net change in balance this op produced (for count-up animations). */
  delta: number;
  /** New events appended this op (for shimmer / toast). */
  events: CreditEvent[];
  /** Milestones newly reached by this op (for one-time celebration). */
  newMilestones: MilestoneId[];
}

export interface DailyBonusResult extends LedgerResult {
  /** Index into `dailyBonusFlavors` for today's (deterministic, not random) flavor. */
  flavorIndex: number;
  /** True if the bonus was just granted (vs. already claimed today). */
  granted: boolean;
}

export type ShowUpKind = 'mood' | 'journal' | 'open';

/**
 * The server boundary. Swap `LocalEntitlementsService` for an HTTP-backed
 * implementation of this exact interface and no screen/state code changes.
 */
export interface EntitlementsService {
  /** Hydrate the authoritative snapshot (server: fetch the account ledger). */
  load(): Promise<EntitlementsSnapshot>;
  /** New account / sign-out / delete: clear the ledger. */
  reset(): Promise<EntitlementsSnapshot>;
  /** Seed the returning demo persona so the economy feels alive (mock only). */
  seedReturning(): Promise<EntitlementsSnapshot>;

  /** Showing up — always earns (idempotent per day) AND advances the streak. */
  earnShowUp(kind: ShowUpKind): Promise<LedgerResult>;
  /** Hitting a goal — positive only; idempotent per day per goal. */
  claimGoal(goalKey: string, amount: number): Promise<LedgerResult>;
  /** Spend sparks (validated against balance server-side). */
  spend(amount: number, label: string): Promise<LedgerResult>;
  /** Unlock an in-depth report: premium = free, otherwise debits reportCost. */
  unlockReport(via: 'credits' | 'premium'): Promise<LedgerResult>;
  /** Claim the GUARANTEED once-per-day bonus. */
  claimDailyBonus(): Promise<DailyBonusResult>;

  /** Free Ask-limit accounting. */
  recordAsk(): Promise<EntitlementsSnapshot>;

  /**
   * SERVER-STUB: mock premium upgrade. A real backend would verify a Play
   * Billing purchase token before flipping tier — NEVER trust the client.
   */
  mockSetTier(tier: Tier): Promise<EntitlementsSnapshot>;
}
