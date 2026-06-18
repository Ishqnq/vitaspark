/**
 * The single shared app state (§9). EVERY screen reads/writes this.
 *
 * CRITICAL (§3.2): `activatedRealms` is the single source of truth. Onboarding
 * AND Settings both write here; Dashboard / Sidebar / Today / Insights all read
 * here — so realm selection propagates everywhere.
 *
 * ARCHITECTURE (Prompt PART 0): value/entitlement state — sparks balance, earn
 * events, streak + grace, daily-bonus claims, premium tier, report unlocks — is
 * NOT owned by this UI state. It lives behind the server-authoritative
 * `entitlements` service (`src/services/entitlements`). This context merely
 * MIRRORS the authoritative snapshot for rendering and forwards mutations to the
 * service. The local stub stands in for the server; swapping in a real backend
 * needs no change here. Raw wellness data (health, mood, journal, screen-time
 * detail) NEVER enters the ledger — it stays on-device.
 *
 * This context still owns the on-device, non-value state: auth/session,
 * activatedRealms, permissions, cloud-consent modes, the one-time report
 * disclosure flag, generated report CONTENT (the unlock is the entitlement; the
 * canned content is on-device), and per-app screen-time goal overrides.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACTIVE_REALM_IDS, RealmId, orderRealms } from '../data/realms';
import { dayKey } from '../data/time';
import {
  user as mockUser,
  creditRules,
  reportSections,
  reportClosing,
  MilestoneId,
} from '../data/mockData';
import {
  entitlements,
  computeEngagementLevel,
  EngagementLevel,
  EntitlementsSnapshot,
  CreditEvent,
  Tier,
  CreditKind,
  LedgerResult,
  DailyBonusResult,
} from '../services/entitlements';

export type CloudAnswersMode = 'off' | 'ask' | 'always';
export type PermissionState = 'granted' | 'denied' | 'unset';
export type { Tier, CreditKind, CreditEvent };

export interface AppUser {
  name: string;
  firstName: string;
  email: string;
  memberSince: string;
  initials: string;
}

export interface GeneratedReport {
  id: string;
  title: string;
  dateLabel: string;
  realms: RealmId[];
  via: 'credits' | 'premium';
  sections: { heading: string; body: string }[];
  closing: string;
}

/** On-device, non-value UI state (persisted separately from the ledger). */
interface PersistedState {
  user: AppUser | null;
  /** Cosmetic, on-device display name (§ fix 2). The SINGLE source of truth for
   *  the name shown in greetings/Profile/etc. Set at sign-in and/or edited in
   *  Profile — both read & write THIS value. NOT linked to auth/backend; kept
   *  self-contained so future Supabase/auth work can't entangle it. Empty = unset
   *  (callers fall back to a neutral default, never the mock persona name). */
  displayName: string;
  isReturningUser: boolean;
  hasOnboarded: boolean;
  activatedRealms: RealmId[];
  permissions: Partial<Record<string, PermissionState>>;
  cloudAnswersMode: CloudAnswersMode;
  cloudReportConsent: CloudAnswersMode;
  reportDisclosureSeen: boolean;
  reports: GeneratedReport[];
  screenTimeGoals: Record<string, number>; // app key -> override goal (minutes)
}

interface AppStateContextValue extends PersistedState {
  hydrated: boolean;
  // ── mirrored ledger snapshot (read-only view of server-authoritative state) ──
  credits: number;
  creditHistory: CreditEvent[];
  streak: EntitlementsSnapshot['streak'];
  tier: Tier;
  dailyBonus: EntitlementsSnapshot['dailyBonus'];
  showUpCount: number;
  /** Engagement Level — derived from the ledger (engagement only, NOT wellbeing). */
  level: EngagementLevel;
  milestones: EntitlementsSnapshot['milestones'];
  // session / auth
  startNewUser: (displayName?: string) => void;
  startReturningUser: (displayName?: string) => void;
  completeOnboarding: (realms: RealmId[]) => void;
  signOut: () => void;
  // cosmetic on-device display name (single source of truth)
  setDisplayName: (name: string) => void;
  // realms (Settings toggles + onboarding both land here)
  setActivatedRealms: (realms: RealmId[]) => void;
  toggleRealm: (id: RealmId) => void;
  isRealmActive: (id: RealmId) => boolean;
  // permissions
  setPermission: (key: string, value: PermissionState) => void;
  // consent
  setCloudAnswersMode: (mode: CloudAnswersMode) => void;
  // privacy center destructive
  deleteAllData: () => void;
  // ── credits / entitlements (forward to the service) ──
  hasEarned: (key: string) => boolean;
  logShowUp: (kind: 'mood' | 'journal' | 'open') => Promise<LedgerResult>;
  claimGoal: (goalKey: string, amount: number) => Promise<LedgerResult>;
  spendCredits: (amount: number, label: string) => Promise<LedgerResult>;
  claimDailyBonus: () => Promise<DailyBonusResult>;
  /** True if the GUARANTEED daily bonus has not yet been claimed today. */
  dailyBonusAvailable: () => boolean;
  // ── tiering ──
  setTier: (tier: Tier) => void;
  canAskToday: () => boolean;
  recordAsk: () => void;
  // ── reports / per-report consent ──
  setCloudReportConsent: (mode: CloudAnswersMode) => void;
  markReportDisclosureSeen: () => void;
  generateReport: (via: 'credits' | 'premium') => Promise<GeneratedReport | null>;
  // ── per-app goals ──
  setScreenTimeGoal: (appKey: string, minutes: number) => void;
  // ── one-time milestone celebration plumbing ──
  pendingMilestone: MilestoneId | null;
  clearMilestone: () => void;
}

const STORAGE_KEY = 'vitaspark.state.v1';

const RETURNING_USER: AppUser = {
  name: mockUser.name,
  firstName: mockUser.firstName,
  email: mockUser.email,
  memberSince: mockUser.memberSince,
  initials: mockUser.initials,
};

const emptyState: PersistedState = {
  user: null,
  displayName: '',
  isReturningUser: false,
  hasOnboarded: false,
  activatedRealms: [],
  permissions: {},
  cloudAnswersMode: 'ask',
  cloudReportConsent: 'ask',
  reportDisclosureSeen: false,
  reports: [],
  screenTimeGoals: {},
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(emptyState);
  const [ledger, setLedger] = useState<EntitlementsSnapshot | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [pendingMilestone, setPendingMilestone] = useState<MilestoneId | null>(null);

  // Load persisted UI state + the authoritative ledger snapshot once.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setState({ ...emptyState, ...JSON.parse(raw) });
      } catch {
        // ignore — fall back to empty state
      }
      try {
        setLedger(await entitlements.load());
      } catch {
        // ledger load failure → leave null until first op
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // Persist UI state on change (ledger persists itself inside the service).
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const update = useCallback((patch: Partial<PersistedState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  // Apply a ledger result: mirror the snapshot, surface any new milestone.
  const applyResult = useCallback(<T extends LedgerResult>(res: T): T => {
    setLedger(res.snapshot);
    if (res.newMilestones.length) setPendingMilestone(res.newMilestones[0]);
    return res;
  }, []);

  // ───────────────────────── session / auth ─────────────────────────
  const startNewUser = useCallback((displayName = '') => {
    setState({
      ...emptyState,
      displayName: displayName.trim(),
      user: { name: '', firstName: '', email: '', memberSince: mockUser.memberSince, initials: '🙂' },
    });
    entitlements.reset().then(setLedger);
  }, []);

  const startReturningUser = useCallback((displayName = '') => {
    setState({
      ...emptyState,
      displayName: displayName.trim(),
      user: RETURNING_USER,
      isReturningUser: true,
      hasOnboarded: true,
      activatedRealms: [...ACTIVE_REALM_IDS],
      permissions: { health: 'granted', location: 'granted', usage: 'granted' },
    });
    entitlements.seedReturning().then(setLedger);
  }, []);

  const setDisplayName = useCallback((name: string) => update({ displayName: name }), [update]);

  const completeOnboarding = useCallback((realms: RealmId[]) => {
    update({
      hasOnboarded: true,
      activatedRealms: orderRealms(realms),
      user: {
        name: mockUser.name,
        firstName: mockUser.firstName,
        email: mockUser.email,
        memberSince: mockUser.memberSince,
        initials: mockUser.initials,
      },
    });
  }, [update]);

  const signOut = useCallback(() => {
    setState(emptyState);
    entitlements.reset().then(setLedger);
  }, []);

  // ───────────────────────── realms ─────────────────────────
  const setActivatedRealms = useCallback(
    (realms: RealmId[]) => update({ activatedRealms: orderRealms(realms) }),
    [update]
  );

  const toggleRealm = useCallback((id: RealmId) => {
    setState((prev) => {
      const on = prev.activatedRealms.includes(id);
      const next = on
        ? prev.activatedRealms.filter((r) => r !== id)
        : orderRealms([...prev.activatedRealms, id]);
      return { ...prev, activatedRealms: next };
    });
  }, []);

  const isRealmActive = useCallback(
    (id: RealmId) => state.activatedRealms.includes(id),
    [state.activatedRealms]
  );

  const setPermission = useCallback(
    (key: string, value: PermissionState) =>
      setState((prev) => ({ ...prev, permissions: { ...prev.permissions, [key]: value } })),
    []
  );

  const setCloudAnswersMode = useCallback(
    (mode: CloudAnswersMode) => update({ cloudAnswersMode: mode }),
    [update]
  );

  const deleteAllData = useCallback(() => {
    // User-requested deletion: clear the on-device UI state AND ask the ledger to
    // clear (a real backend would honor an account-data deletion request here).
    setState((prev) => ({
      ...emptyState,
      user: prev.user,
      isReturningUser: prev.isReturningUser,
      hasOnboarded: prev.hasOnboarded,
      cloudAnswersMode: 'off',
      cloudReportConsent: 'off',
    }));
    entitlements.reset().then(setLedger);
  }, []);

  // ───────────────────────── credits / entitlements ─────────────────────────
  const hasEarned = useCallback((key: string) => !!ledger?.earnedKeys.includes(key), [ledger]);

  const logShowUp = useCallback(
    (kind: 'mood' | 'journal' | 'open') => entitlements.earnShowUp(kind).then(applyResult),
    [applyResult]
  );

  const claimGoal = useCallback(
    (goalKey: string, amount: number) => entitlements.claimGoal(goalKey, amount).then(applyResult),
    [applyResult]
  );

  const spendCredits = useCallback(
    (amount: number, label: string) => entitlements.spend(amount, label).then(applyResult),
    [applyResult]
  );

  const claimDailyBonus = useCallback(
    () => entitlements.claimDailyBonus().then(applyResult),
    [applyResult]
  );

  const dailyBonusAvailable = useCallback(
    () => !!ledger && ledger.dailyBonus.lastClaimedDay !== dayKey(new Date()),
    [ledger]
  );

  // ───────────────────────── tiering ─────────────────────────
  const setTier = useCallback((tier: Tier) => {
    entitlements.mockSetTier(tier).then(setLedger);
  }, []);

  const canAskToday = useCallback(() => {
    if (!ledger) return false;
    if (ledger.tier === 'premium') return true;
    const today = dayKey(new Date());
    if (ledger.askUsage.day !== today) return true;
    return ledger.askUsage.count < 1; // Free (Basic): 1 question/day
  }, [ledger]);

  const recordAsk = useCallback(() => {
    entitlements.recordAsk().then(setLedger);
  }, []);

  // ─────────────────── reports / per-report consent ───────────────────
  const setCloudReportConsent = useCallback(
    (mode: CloudAnswersMode) => update({ cloudReportConsent: mode }),
    [update]
  );
  const markReportDisclosureSeen = useCallback(() => update({ reportDisclosureSeen: true }), [update]);

  // The UNLOCK is the entitlement (validated server-side); the report CONTENT is
  // built on-device from canned, realm-scoped sections (STUB — no real LLM call).
  const generateReport = useCallback(
    async (via: 'credits' | 'premium'): Promise<GeneratedReport | null> => {
      const res = await entitlements.unlockReport(via);
      applyResult(res);
      if (!res.ok) return null;
      const realms = orderRealms(state.activatedRealms);
      const sections = realms
        .map((r) => reportSections[r])
        .filter((x): x is { heading: string; body: string } => !!x);
      const now = new Date();
      const report: GeneratedReport = {
        id: `r${Date.now()}`,
        title: 'In-depth wellness report',
        dateLabel: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        realms,
        via,
        sections,
        closing: reportClosing,
      };
      setState((prev) => ({ ...prev, reports: [report, ...prev.reports].slice(0, 20) }));
      return report;
    },
    [applyResult, state.activatedRealms]
  );

  // ───────────────────────── per-app goals ─────────────────────────
  const setScreenTimeGoal = useCallback((appKey: string, minutes: number) => {
    setState((prev) => ({ ...prev, screenTimeGoals: { ...prev.screenTimeGoals, [appKey]: minutes } }));
  }, []);

  const clearMilestone = useCallback(() => setPendingMilestone(null), []);

  // Snapshot fields exposed for rendering (fall back to zeros pre-hydration).
  const snap = ledger;

  const value = useMemo<AppStateContextValue>(
    () => ({
      ...state,
      hydrated,
      credits: snap?.credits ?? 0,
      creditHistory: snap?.creditHistory ?? [],
      streak: snap?.streak ?? { count: 0, lastActiveDay: null, graceWeekKey: null, graceUsed: 0 },
      tier: snap?.tier ?? 'free',
      dailyBonus: snap?.dailyBonus ?? { lastClaimedDay: null },
      showUpCount: snap?.showUpCount ?? 0,
      level: computeEngagementLevel(
        snap ?? ({ lifetimeEarned: 0, showUpCount: 0 } as EntitlementsSnapshot)
      ),
      milestones: snap?.milestones ?? {},
      startNewUser,
      startReturningUser,
      completeOnboarding,
      signOut,
      setDisplayName,
      setActivatedRealms,
      toggleRealm,
      isRealmActive,
      setPermission,
      setCloudAnswersMode,
      deleteAllData,
      hasEarned,
      logShowUp,
      claimGoal,
      spendCredits,
      claimDailyBonus,
      dailyBonusAvailable,
      setTier,
      canAskToday,
      recordAsk,
      setCloudReportConsent,
      markReportDisclosureSeen,
      generateReport,
      setScreenTimeGoal,
      pendingMilestone,
      clearMilestone,
    }),
    [
      state,
      hydrated,
      snap,
      startNewUser,
      startReturningUser,
      completeOnboarding,
      signOut,
      setDisplayName,
      setActivatedRealms,
      toggleRealm,
      isRealmActive,
      setPermission,
      setCloudAnswersMode,
      deleteAllData,
      hasEarned,
      logShowUp,
      claimGoal,
      spendCredits,
      claimDailyBonus,
      dailyBonusAvailable,
      setTier,
      canAskToday,
      recordAsk,
      setCloudReportConsent,
      markReportDisclosureSeen,
      generateReport,
      setScreenTimeGoal,
      pendingMilestone,
      clearMilestone,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
