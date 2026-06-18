/**
 * THE single source of mock content (§9). Every screen reads from here so
 * numbers stay consistent. Persona: "Aanya Sharma", member since May 2026.
 *
 * Reminder of the rules these values respect:
 *  - NO composite scores anywhere (§3.1). No 0–100 grades, no overall rings.
 *  - Strong/red status color ONLY in Environmental/AQI (§3.5).
 *  - Physical (Health Connect) and per-app screen time (UsageStatsManager) now read REAL
 *    on-device data on an Android dev build; the values here are the FALLBACK/seed shown where
 *    the native modules can't run (web/Expo Go) and the seed for goals, labels & report content.
 */

import { RealmId } from './realms';

export const user = {
  name: 'Aanya Sharma',
  firstName: 'Aanya',
  email: 'aanya.sharma@example.com',
  memberSince: 'May 2026',
  initials: 'AS',
  location: 'Delhi, India',
};

/** Tiny inline chart series (kept short — these feed the SVG mini charts). */
export type Series = number[];

// ───────────────────────────── Physical ─────────────────────────────
export const physical = {
  statusLine: 'Steady week — a little less sleep than usual.',
  goals: { steps: 8000, sleepHours: 8, activeCalories: 500 },
  stats: {
    steps: { value: 6420, unit: 'steps', series: [5200, 7100, 8300, 6900, 7400, 5100, 6420] as Series },
    heartRate: { value: 72, unit: 'bpm resting', series: [70, 71, 69, 73, 72, 74, 72] as Series },
    activeCalories: { value: 410, unit: 'kcal', series: [380, 520, 610, 470, 540, 300, 410] as Series },
    sleep: { value: 6.4, unit: 'h last night', series: [7.2, 6.8, 7.0, 6.1, 6.5, 7.4, 6.4] as Series },
  },
  connected: ['Health Connect', 'Strava'],
  strava: { lastActivity: 'Morning run · 5.2 km', pace: '6:10 /km', when: '2 days ago' },
  howThisConnects:
    'Physical signals like sleep and movement often show up later in your mood and focus. We watch for those threads — never a score.',
};

// ──────────────────────────── Emotional ─────────────────────────────
export const emotional = {
  statusLine: 'Mostly steady, a couple of brighter mornings.',
  // mood: -1 sad / 0 neutral / 1 happy across the last 7 days
  moodSeries: [0, 1, 0, -1, 0, 1, 1] as Series,
  todayMood: null as null | 'low' | 'okay' | 'good',
  lastCheckIn: 'Yesterday, 9:14 PM',
  journalEntries: [
    { id: 'j1', date: 'Yesterday', preview: 'Long day but the evening walk helped reset things…', words: 84 },
    { id: 'j2', date: 'Jun 6', preview: 'Felt scattered in the afternoon. Too many tabs, literally.', words: 51 },
    { id: 'j3', date: 'Jun 4', preview: 'Good call with mum. Grateful for the slow morning.', words: 38 },
  ],
  howThisConnects:
    'Your reflections stay private on this device. We only look for gentle patterns between how you feel and what your days hold.',
};

// ─────────────────────────── Environmental ──────────────────────────
// The ONLY realm allowed strong/red status color (AQI).
export const environmental = {
  city: 'Delhi',
  aqi: 168,
  aqiCategory: 'Unhealthy for sensitive',
  temperatureC: 33,
  condition: 'Hazy sunshine',
  humidity: 41,
  wind: '12 km/h',
  aqiSeries: [142, 155, 171, 160, 168, 174, 168] as Series,
  gentleNote:
    'Air is a bit harsh for sensitive groups today. If you head out, an easy pace and a mask are kind choices — no need to worry.',
  howThisConnects:
    'On hazier days, some people notice lower energy or mood. We’ll let you know if that pattern shows up for you.',
};

// ──────────────────────── Digital Wellbeing ─────────────────────────
export const digital = {
  statusLine: 'A touch above your screen-time goal today.',
  goalHours: 4,
  todayHours: 4.7,
  series: [5.1, 3.8, 4.2, 6.0, 4.5, 3.2, 4.7] as Series,
  // categories sum to todayHours; neutral colors, never red.
  categories: [
    { key: 'entertainment', label: 'Entertainment', hours: 2.1, color: 'catEntertainment' as const },
    { key: 'social', label: 'Social', hours: 1.4, color: 'catSocial' as const },
    { key: 'productivity', label: 'Productivity', hours: 1.2, color: 'catProductivity' as const },
  ],
  howThisConnects:
    'Screen time on its own isn’t good or bad. We just watch whether heavier days line up with how you sleep or feel.',
};

// ───────────────────────────── Insights ─────────────────────────────
export interface Insight {
  id: string;
  /** Realms this insight draws from — used to scope by activatedRealms. */
  realms: RealmId[];
  statement: string;
  detail: string;
  confidence: 'tentative' | 'emerging' | 'consistent';
  factors: string[];
  sources: string[];
  series: Series;
  /** A low-confidence insight is the only one shown to brand-new users. */
  earlyStateSafe?: boolean;
}

export const insights: Insight[] = [
  {
    id: 'i1',
    realms: ['digital', 'emotional'],
    statement: 'On days your screen time tops 5 hours, your mood tends to dip the next morning.',
    detail:
      'Over the last few weeks, mornings after a heavier-than-usual screen day skewed a little lower. It’s a soft pattern, not a rule.',
    confidence: 'emerging',
    factors: ['Screen time > 5h', 'Next-morning mood check-in'],
    sources: ['Digital Wellbeing', 'Emotional'],
    series: [1, 0, 1, -1, 0, -1, 0],
  },
  {
    id: 'i2',
    realms: ['physical', 'emotional'],
    statement: 'Nights under 6.5 hours of sleep often come before a lower-energy afternoon.',
    detail:
      'Shorter nights showed up ahead of dips in your activity and mood the following day. Worth a gentle eye.',
    confidence: 'consistent',
    factors: ['Sleep < 6.5h', 'Afternoon activity', 'Mood'],
    sources: ['Physical', 'Emotional'],
    series: [0, -1, 0, -1, 0, 0, -1],
  },
  {
    id: 'i3',
    realms: ['environmental', 'physical'],
    statement: 'Hazier-air days line up with fewer outdoor steps for you.',
    detail:
      'When local AQI climbed, your step count leaned lower — likely more indoor time. Nothing alarming.',
    confidence: 'emerging',
    factors: ['AQI > 150', 'Daily steps'],
    sources: ['Environmental', 'Physical'],
    series: [1, 0, -1, 0, -1, -1, 0],
  },
  {
    id: 'i4',
    realms: ['digital', 'physical'],
    statement: 'Later-night phone use slightly shortens that night’s sleep.',
    detail:
      'Evenings with more screen time after 10 PM nudged your sleep a little shorter. A soft, early signal.',
    confidence: 'tentative',
    factors: ['Screen time after 10 PM', 'Sleep duration'],
    sources: ['Digital Wellbeing', 'Physical'],
    series: [0, -1, 0, 0, -1, 0, 0],
    earlyStateSafe: true,
  },
];

/**
 * Suggested questions for Ask — scoped to the user's own data only AND to
 * `activatedRealms` (§3.2). Each question declares the realms it draws from; the
 * screen shows a question only when ALL of its realms are active, so a
 * deactivated realm never leaks into the suggestions.
 */
export const suggestedQuestions: { text: string; realms: RealmId[] }[] = [
  { text: 'Why was my mood lower this week?', realms: ['emotional'] },
  { text: 'How has my sleep been trending?', realms: ['physical'] },
  { text: 'Does my sleep affect my mood?', realms: ['physical', 'emotional'] },
  { text: 'Compare sleep and screen time.', realms: ['physical', 'digital'] },
  { text: 'Does screen time affect how I feel?', realms: ['digital', 'emotional'] },
  { text: 'Do hazy days affect my steps?', realms: ['environmental', 'physical'] },
  { text: 'How is the air quality affecting me?', realms: ['environmental'] },
  { text: 'Which apps take up most of my time?', realms: ['digital'] },
];

// ───────────────────────────── Today ────────────────────────────────
export const today = {
  greeting: 'Good evening',
  dateLabel: 'Tuesday, 9 June',
  snapshot: [
    { key: 'steps', label: 'Steps', value: '6,420', accent: 'steps' as const },
    { key: 'sleep', label: 'Sleep', value: '6.4 h', accent: 'sleep' as const },
    { key: 'mood', label: 'Mood', value: '🙂 Okay', accent: 'calories' as const },
    { key: 'screen', label: 'Screen', value: '4.7 h', accent: 'screen' as const },
  ],
  // Each gentle suggestion declares the realm(s) it draws from. Today filters
  // these by `activatedRealms` (§3.2) so a deactivated realm — e.g. air quality
  // or screen time — never surfaces a suggestion.
  suggestions: [
    { text: 'A 10-minute walk before sundown could feel good today.', realms: ['physical'] as RealmId[] },
    { text: 'Air’s a little hazy — maybe keep the workout indoors.', realms: ['environmental'] as RealmId[] },
    { text: 'You’re close to your screen-time goal. No pressure either way.', realms: ['digital'] as RealmId[] },
    { text: 'A few quiet minutes to note how today felt might be nice.', realms: ['emotional'] as RealmId[] },
  ],
};

// ─────────────────────── Privacy / audit log ────────────────────────
export const auditLog = [
  { id: 'a1', label: 'Mood check-in saved', where: 'on-device' as const, when: 'Yesterday 9:14 PM' },
  { id: 'a2', label: 'Insight generated (Sleep × Mood)', where: 'on-device' as const, when: 'Yesterday 7:02 AM' },
  { id: 'a3', label: 'Air quality fetched (Delhi)', where: 'cloud' as const, when: 'Today 7:30 AM' },
  { id: 'a4', label: 'Journal entry saved', where: 'on-device' as const, when: 'Jun 6, 10:48 PM' },
  { id: 'a5', label: 'Screen-time summary computed', where: 'on-device' as const, when: 'Today 6:00 AM' },
];

/** Per-realm convenience accessor for the status line shown on cards. */
export const realmStatusLine: Record<RealmId, string> = {
  physical: physical.statusLine,
  emotional: emotional.statusLine,
  environmental: `${environmental.city} · AQI ${environmental.aqi} · ${environmental.temperatureC}°`,
  digital: digital.statusLine,
  social: 'Coming soon',
  intellectual: 'Coming soon',
};

/** Per-realm tiny series for the card mini charts. */
export const realmCardSeries: Record<RealmId, Series> = {
  physical: physical.stats.steps.series,
  emotional: emotional.moodSeries.map((m) => m + 1), // shift to 0..2 for chart
  environmental: environmental.aqiSeries,
  digital: digital.series,
  social: [],
  intellectual: [],
};

// ─────────────────────── Credits / gamification (§ Prompt A) ───────────────
// Credits are a spendable CURRENCY (✨ sparks), NEVER a wellbeing score.
// Two earning paths: "showing up" (always earns, never gated on outcomes) and
// "hitting goals" (positive framing only — missed goals stay quiet, never shamed).

export const creditRules = {
  // Showing up — controllable, kind. These always earn.
  showUp: { mood: 5, journal: 8, open: 3 },
  // Hitting goals — positive framing only.
  goal: { steps: 10, appGoal: 10 },
  // Free path to in-depth reports: spend this many credits to unlock one.
  // FIXED, single source of the price — use creditRules.reportCost everywhere.
  reportCost: 180,
  // Streaks: silent automatic grace days per rolling (Mon-based) week.
  graceDaysPerWeek: 2,
  // Daily bonus — a GUARANTEED, once-per-day gift for showing up. NOT a gamble:
  // the spark amount is fixed (never "you could win"), only the FLAVOR rotates.
  // Enforcement of once-per-day is server-authoritative (see entitlements service).
  dailyBonus: 6,
};

/**
 * Daily-bonus FLAVORS (§ Prompt A.4). The bonus is GUARANTEED and constant in
 * value (`creditRules.dailyBonus` ✨ every day). These rotate the *wrapper* only
 * — a calm, encouraging surprise, sometimes a reflection prompt. This is NOT a
 * wheel/gamble: there are no odds, no "win", no loss, no real-money value. The
 * flavor is chosen deterministically by the day index, never randomized.
 */
export interface DailyBonusFlavor {
  emoji: string;
  title: string;
  blurb: string;
  /** Optional gentle reflection prompt — a small extra, never a task. */
  prompt?: string;
}

export const dailyBonusFlavors: DailyBonusFlavor[] = [
  { emoji: '🌱', title: 'A little something for showing up', blurb: 'Thanks for being here today. Same gift, every day — no luck involved.' },
  { emoji: '☕', title: 'Today’s gentle gift', blurb: 'A few sparks, just for opening the app.', prompt: 'What’s one small thing you’re looking forward to today?' },
  { emoji: '🌿', title: 'Showing up counts', blurb: 'Here’s your daily sparks — guaranteed, calm, yours.' },
  { emoji: '✨', title: 'Your daily sparks', blurb: 'No spinning, no odds — the same kind welcome each day.', prompt: 'Name one thing that went okay yesterday.' },
  { emoji: '🪴', title: 'Steady wins', blurb: 'Quietly building. Here are today’s sparks for turning up.' },
  { emoji: '🌤️', title: 'A small daily kindness', blurb: 'Guaranteed sparks for showing up — that’s the whole game.', prompt: 'How would you like today to feel?' },
  { emoji: '💛', title: 'Glad you’re here', blurb: 'Take your sparks. Nothing to chase, nothing to lose.' },
];

/**
 * One-time MILESTONES (§ Prompt A.4) — positive moments celebrated when reached.
 * Never a countdown, never comparative to other users, never guilt if unreached.
 * Conditions are evaluated server-side in the entitlements service.
 */
export type MilestoneId = 'first_showup' | 'week_one' | 'checkins_25' | 'first_report';

export const milestones: { id: MilestoneId; emoji: string; title: string; blurb: string }[] = [
  { id: 'first_showup', emoji: '🌟', title: 'First check-in', blurb: 'You showed up for the first time. That’s the hardest one.' },
  { id: 'week_one', emoji: '🗓️', title: 'A full week of showing up', blurb: 'Seven days on your streak — gently, grace days and all.' },
  { id: 'checkins_25', emoji: '🌳', title: '25 check-ins', blurb: 'Twenty-five times you turned up for yourself. Quietly huge.' },
  { id: 'first_report', emoji: '📄', title: 'First in-depth report', blurb: 'You earned and unlocked your first deeper read. Nicely done.' },
];

/**
 * Engagement LEVEL tiers (§ Prompt new element). The Level reflects ENGAGEMENT
 * ONLY — days shown up / total sparks earned over time. It is the SAME
 * "currency, not a score" principle as sparks: it MUST NEVER be derived from
 * health, mood, sleep, screen-time or any wellness data, and never reads as a
 * wellbeing grade. Names describe showing-up consistency, not wellness.
 * `minXp` is the cumulative engagement-XP needed to REACH that level.
 */
export interface LevelTier {
  level: number;
  name: string;
  minXp: number;
}

export const levelTiers: LevelTier[] = [
  { level: 1, name: 'Kindling', minXp: 0 },
  { level: 2, name: 'Warming up', minXp: 80 },
  { level: 3, name: 'Consistent', minXp: 220 },
  { level: 4, name: 'Steady', minXp: 450 },
  { level: 5, name: 'Devoted', minXp: 800 },
  { level: 6, name: 'Luminous', minXp: 1300 },
  { level: 7, name: 'Radiant', minXp: 2000 },
  { level: 8, name: 'Beacon', minXp: 3000 },
];

/** Friendly labels for the "how you earned" history. */
export const creditLabels: Record<string, string> = {
  mood: 'Mood check-in',
  journal: 'Journal entry',
  open: 'Daily check-in',
  steps: 'Met your step goal',
  'app:instagram': 'Stayed under your Instagram goal',
  'app:facebook': 'Stayed under your Facebook goal',
  'app:youtube': 'Stayed under your YouTube goal',
};

/**
 * Seed values for the returning persona (Aanya) so the economy feels alive on
 * first open. New users start empty (0 sparks, no streak). The streak's
 * lastActiveDay is seeded to "yesterday" at runtime so logging today bumps it.
 */
export const creditsSeed = {
  balance: 165,
  // Lifetime sparks earned over time (engagement total → Engagement Level).
  // Higher than the current balance because some were already spent. Lands the
  // returning persona mid "Level 3 · Consistent".
  lifetimeEarned: 250,
  streakCount: 5,
  history: [
    { id: 's1', label: 'Stayed under your Facebook goal', amount: 10, kind: 'goal' as const, dateLabel: 'Yesterday' },
    { id: 's2', label: 'Journal entry', amount: 8, kind: 'showup' as const, dateLabel: 'Yesterday' },
    { id: 's3', label: 'Mood check-in', amount: 5, kind: 'showup' as const, dateLabel: 'Yesterday' },
    { id: 's4', label: 'Met your step goal', amount: 10, kind: 'goal' as const, dateLabel: 'Jun 10' },
    { id: 's5', label: 'Daily check-in', amount: 3, kind: 'showup' as const, dateLabel: 'Jun 10' },
  ],
};

// ───────────────── Per-app screen-time goals (§ Prompt A.4) ─────────────────
// Goal is per-app RESTRAINT, not total screen-time reduction. Neutral colors
// only — red stays reserved for AQI. Usage is MOCK (Prompt B swaps in real data).
export interface AppUsage {
  key: string;
  label: string;
  emoji: string;
  /** Android package queried via UsageStatsManager (§ Prompt PART 3). */
  androidPackage: string;
  /** Fallback usage (minutes) shown only where the native module can't run
   *  (web/Expo Go). On a real Android build, real usage replaces this. */
  usedMin: number;
  /** Default daily target in minutes (user can override in state). */
  goalMin: number;
}

export const appScreenTime: { apps: AppUsage[] } = {
  apps: [
    { key: 'instagram', label: 'Instagram', emoji: '📸', androidPackage: 'com.instagram.android', usedMin: 38, goalMin: 45 },
    { key: 'facebook', label: 'Facebook', emoji: '👥', androidPackage: 'com.facebook.katana', usedMin: 22, goalMin: 30 },
    { key: 'youtube', label: 'YouTube', emoji: '▶️', androidPackage: 'com.google.android.youtube', usedMin: 72, goalMin: 60 },
  ],
};

// ──────────────── In-depth reports (premium feature, § Prompt A.2/A.3) ──────
// Reports conceptually use a CLOUD AI, so consent is explicit & per-report.
// Generation is STUBBED — no real LLM call. These are the specific derived
// metrics the consent sheet discloses, scoped by realm.
export const reportDerivedMetrics: Partial<Record<RealmId, string>> = {
  physical: 'Sleep & step averages (7 daily points)',
  emotional: 'Mood-trend shape (anonymized, no journal text)',
  environmental: 'Local air-quality exposure summary',
  digital: 'Screen-time vs your goals (per app)',
};

/** Canned, scoped report sections (stub for the on-device → cloud LLM). */
export const reportSections: Partial<Record<RealmId, { heading: string; body: string }>> = {
  physical: {
    heading: 'Movement & rest',
    body:
      'Your sleep held around 6.4–7.2h this week, dipping on the two nights before lower-activity afternoons. Steps were steadiest on mornings after a 7h+ night — a gentle thread worth keeping an eye on, not a rule.',
  },
  emotional: {
    heading: 'Mood & reflection',
    body:
      'Mood check-ins skewed brighter on mornings following an evening walk or a slower start. Two lower mornings both trailed shorter-sleep nights. Your reflections stayed on-device; only the trend shape informed this.',
  },
  environmental: {
    heading: 'Surroundings',
    body:
      'On the three hazier-air days (AQI > 150), your outdoor steps leaned lower — likely more indoor time. Nothing alarming; just context for how the city’s air threads into your week.',
  },
  digital: {
    heading: 'Digital balance',
    body:
      'You stayed under your Instagram and Facebook goals most days. Heavier late-evening screen time lined up with slightly shorter sleep on a couple of nights — a soft signal, surfaced gently.',
  },
};

export const reportClosing =
  'This report draws only on your activated realms. Derived metrics were minimized before leaving your device and were not retained by the cloud AI after generating this report.';
