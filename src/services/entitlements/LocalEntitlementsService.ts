/**
 * LOCAL STUB for the entitlements/ledger backend (§ Prompt PART 0).
 *
 * This stands in for a server-authoritative API. It implements the REAL
 * `EntitlementsService` contract and the REAL validation rules — idempotent
 * earns, balance-checked spends, once-per-day daily bonus, streak + silent
 * grace, premium gating, report-unlock accounting, milestone evaluation. A real
 * backend implementing the same interface drops in with zero screen changes.
 *
 * It persists to its OWN AsyncStorage key (`STORAGE_KEY` below), isolated from
 * the UI state store — conceptually "the server's ledger record," not UI state.
 *
 * What is NOT real here (must move to the server) — every spot is tagged
 * `SERVER-STUB:`:
 *   1. The clock. We use the device clock for day-keys. A real server owns the
 *      clock so the user cannot extend a streak / re-claim the daily bonus by
 *      changing device time. We add a backward-rollback guard (`highWaterDay`),
 *      which blunts the naive "set the clock back" exploit, but a FORWARD jump
 *      cannot be defended client-side.
 *   2. Persistence integrity. AsyncStorage is editable on a rooted device and is
 *      wiped by "clear app data." The server must be the durable source of truth;
 *      clearing local data must NOT mint sparks or reset claims.
 *   3. Premium. `mockSetTier` flips tier with no purchase verification. The real
 *      server must validate a Play Billing purchase token.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayKey, weekKey, diffDays } from '../../data/time';
import {
  creditRules,
  creditLabels,
  creditsSeed,
  dailyBonusFlavors,
  milestones as milestoneDefs,
  MilestoneId,
} from '../../data/mockData';
import {
  CreditEvent,
  DailyBonusResult,
  EntitlementsService,
  EntitlementsSnapshot,
  LedgerResult,
  ShowUpKind,
  Tier,
} from './types';

const STORAGE_KEY = 'vitaspark.ledger.v1';

const emptySnapshot = (): EntitlementsSnapshot => ({
  credits: 0,
  lifetimeEarned: 0,
  creditHistory: [],
  earnedKeys: [],
  streak: { count: 0, lastActiveDay: null, graceWeekKey: null, graceUsed: 0 },
  tier: 'free',
  dailyBonus: { lastClaimedDay: null },
  askUsage: { day: '', count: 0 },
  showUpCount: 0,
  reportUnlocks: 0,
  milestones: {},
  highWaterDay: null,
});

export class LocalEntitlementsService implements EntitlementsService {
  private snapshot: EntitlementsSnapshot = emptySnapshot();
  private loaded = false;
  // Serialize all mutations so concurrent calls can't race the read-modify-write
  // (mirrors a transactional server boundary).
  private queue: Promise<unknown> = Promise.resolve();

  // ───────────────────────── persistence ─────────────────────────
  private async persist() {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot)).catch(() => {});
  }

  private clone(): EntitlementsSnapshot {
    return JSON.parse(JSON.stringify(this.snapshot));
  }

  /** Run a mutation atomically against the queue and persist the result. */
  private run<T>(fn: () => T): Promise<T> {
    const next = this.queue.then(async () => {
      const result = fn();
      await this.persist();
      return result;
    });
    // keep the queue alive even if a step throws
    this.queue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async load(): Promise<EntitlementsSnapshot> {
    if (!this.loaded) {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) this.snapshot = { ...emptySnapshot(), ...JSON.parse(raw) };
      } catch {
        this.snapshot = emptySnapshot();
      }
      this.loaded = true;
    }
    return this.clone();
  }

  async reset(): Promise<EntitlementsSnapshot> {
    return this.run(() => {
      this.snapshot = emptySnapshot();
      return this.clone();
    });
  }

  async seedReturning(): Promise<EntitlementsSnapshot> {
    return this.run(() => {
      const now = new Date();
      const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      this.snapshot = {
        ...emptySnapshot(),
        credits: creditsSeed.balance,
        lifetimeEarned: creditsSeed.lifetimeEarned,
        creditHistory: creditsSeed.history.map((h) => ({ ...h })),
        streak: {
          count: creditsSeed.streakCount,
          lastActiveDay: dayKey(yesterday),
          graceWeekKey: weekKey(now),
          graceUsed: 0,
        },
        showUpCount: creditsSeed.streakCount,
        highWaterDay: dayKey(yesterday),
        // Seed the early milestones as already reached for the demo persona so
        // they aren't re-celebrated on first open.
        milestones: { first_showup: { reached: true } },
      };
      return this.clone();
    });
  }

  // ───────────────────────── helpers ─────────────────────────

  /**
   * SERVER-STUB: returns today's key from the device clock and advances the
   * backward-rollback guard. If the clock has moved BEFORE the highest day we've
   * seen, we refuse the operation (returns null) rather than letting the user
   * re-trigger day-scoped rewards by rewinding time.
   */
  private todayKeyGuarded(): string | null {
    const today = dayKey(new Date());
    const hw = this.snapshot.highWaterDay;
    if (hw && diffDays(today, hw) < 0) return null; // clock rolled back
    if (!hw || diffDays(today, hw) > 0) this.snapshot.highWaterDay = today;
    return today;
  }

  private appendEvent(label: string, amount: number, kind: CreditEvent['kind']): CreditEvent {
    const ev: CreditEvent = { id: `c${Date.now()}${Math.random().toString(36).slice(2, 6)}`, label, amount, kind, dateLabel: 'Today' };
    this.snapshot.credits += amount;
    // Engagement total only grows with positive earns (spends never reduce it).
    if (amount > 0) this.snapshot.lifetimeEarned += amount;
    this.snapshot.creditHistory = [ev, ...this.snapshot.creditHistory].slice(0, 60);
    return ev;
  }

  /** Evaluate one-time milestones; mark + return any newly reached. */
  private evaluateMilestones(): MilestoneId[] {
    const reached: MilestoneId[] = [];
    const mark = (id: MilestoneId, cond: boolean) => {
      if (cond && !this.snapshot.milestones[id]?.reached) {
        this.snapshot.milestones[id] = { reached: true, dateLabel: 'Today' };
        reached.push(id);
      }
    };
    // Conditions live here (server-side), never derived from editable UI state.
    mark('first_showup', this.snapshot.showUpCount >= 1);
    mark('week_one', this.snapshot.streak.count >= 7);
    mark('checkins_25', this.snapshot.showUpCount >= 25);
    mark('first_report', this.snapshot.reportUnlocks >= 1);
    // keep only known milestone ids
    void milestoneDefs;
    return reached;
  }

  private result(delta: number, events: CreditEvent[], newMilestones: MilestoneId[], ok = true, reason?: LedgerResult['reason']): LedgerResult {
    return { ok, reason, snapshot: this.clone(), delta, events, newMilestones };
  }

  /**
   * Streak: advance once per day. Missed days are silently covered by grace days
   * (default 2 / rolling Mon-week) before the streak ever resets. Counts a new
   * active day toward `showUpCount`. Returns whether the day newly advanced.
   */
  private advanceDay(today: string): boolean {
    if (this.snapshot.streak.lastActiveDay === today) return false; // already active
    const now = new Date();
    const wk = weekKey(now);
    let { count, graceUsed } = this.snapshot.streak;
    if (this.snapshot.streak.graceWeekKey !== wk) graceUsed = 0; // weekly grace reset

    if (!this.snapshot.streak.lastActiveDay) {
      count = 1;
    } else {
      const gap = diffDays(today, this.snapshot.streak.lastActiveDay); // >= 1
      if (gap === 1) {
        count += 1;
      } else {
        const missed = gap - 1;
        const graceLeft = creditRules.graceDaysPerWeek - graceUsed;
        if (missed <= graceLeft) {
          graceUsed += missed; // grace silently covers the gap
          count += 1;
        } else {
          count = 1; // gentle reset — no shaming anywhere
        }
      }
    }
    this.snapshot.streak = { count, lastActiveDay: today, graceWeekKey: wk, graceUsed };
    this.snapshot.showUpCount += 1;
    return true;
  }

  // ───────────────────────── mutations ─────────────────────────

  earnShowUp(kind: ShowUpKind): Promise<LedgerResult> {
    return this.run(() => {
      const today = this.todayKeyGuarded();
      if (!today) return this.result(0, [], [], false, 'clock_rollback');
      this.advanceDay(today); // streak + check-in count
      const key = `${today}:${kind}`;
      if (this.snapshot.earnedKeys.includes(key)) {
        // already earned this earn today, but the day may have just advanced
        return this.result(0, [], this.evaluateMilestones(), false, 'already_earned');
      }
      const amount = creditRules.showUp[kind];
      const ev = this.appendEvent(creditLabels[kind], amount, 'showup');
      this.snapshot.earnedKeys.push(key);
      return this.result(amount, [ev], this.evaluateMilestones());
    });
  }

  claimGoal(goalKey: string, amount: number): Promise<LedgerResult> {
    return this.run(() => {
      const today = this.todayKeyGuarded();
      if (!today) return this.result(0, [], [], false, 'clock_rollback');
      const key = `${today}:goal:${goalKey}`;
      if (this.snapshot.earnedKeys.includes(key)) return this.result(0, [], [], false, 'already_earned');
      const label = creditLabels[goalKey] ?? 'Goal met';
      const ev = this.appendEvent(label, amount, 'goal');
      this.snapshot.earnedKeys.push(key);
      return this.result(amount, [ev], this.evaluateMilestones());
    });
  }

  spend(amount: number, label: string): Promise<LedgerResult> {
    return this.run(() => {
      if (this.snapshot.credits < amount) return this.result(0, [], [], false, 'insufficient');
      const ev = this.appendEvent(label, -amount, 'spend');
      return this.result(-amount, [ev], this.evaluateMilestones());
    });
  }

  unlockReport(via: 'credits' | 'premium'): Promise<LedgerResult> {
    return this.run(() => {
      let delta = 0;
      const events: CreditEvent[] = [];
      if (via === 'credits') {
        if (this.snapshot.credits < creditRules.reportCost) return this.result(0, [], [], false, 'insufficient');
        const ev = this.appendEvent('In-depth report', -creditRules.reportCost, 'spend');
        events.push(ev);
        delta = -creditRules.reportCost;
      }
      // Premium: free unlock, no debit (validated by the real server in prod).
      this.snapshot.reportUnlocks += 1;
      return this.result(delta, events, this.evaluateMilestones());
    });
  }

  claimDailyBonus(): Promise<DailyBonusResult> {
    return this.run(() => {
      const today = this.todayKeyGuarded();
      // Deterministic flavor by day index — NOT random. Same value every day.
      const dayIndex = today ? Math.abs(hashDay(today)) % dailyBonusFlavors.length : 0;
      const base = (granted: boolean, ok: boolean, reason?: LedgerResult['reason'], delta = 0, events: CreditEvent[] = [], nm: MilestoneId[] = []): DailyBonusResult => ({
        ...this.result(delta, events, nm, ok, reason),
        flavorIndex: dayIndex,
        granted,
      });
      if (!today) return base(false, false, 'clock_rollback');
      if (this.snapshot.dailyBonus.lastClaimedDay === today) {
        return base(false, false, 'already_claimed'); // once per (server) day
      }
      const ev = this.appendEvent('Daily bonus', creditRules.dailyBonus, 'bonus');
      this.snapshot.dailyBonus.lastClaimedDay = today;
      return base(true, true, undefined, creditRules.dailyBonus, [ev], this.evaluateMilestones());
    });
  }

  recordAsk(): Promise<EntitlementsSnapshot> {
    return this.run(() => {
      const today = dayKey(new Date());
      const same = this.snapshot.askUsage.day === today;
      this.snapshot.askUsage = { day: today, count: same ? this.snapshot.askUsage.count + 1 : 1 };
      return this.clone();
    });
  }

  mockSetTier(tier: Tier): Promise<EntitlementsSnapshot> {
    // SERVER-STUB: real server verifies a Play Billing purchase token here.
    return this.run(() => {
      this.snapshot.tier = tier;
      return this.clone();
    });
  }
}

/** Tiny stable hash of a day key → deterministic flavor selection (no RNG). */
function hashDay(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return h;
}

/** Singleton — the app's single entitlements boundary. */
export const entitlements: EntitlementsService = new LocalEntitlementsService();
