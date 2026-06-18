@AGENTS.md

# VitaSpark

Privacy-first Android wellness app. Core value: plain-language, **cross-signal insights**
across wellness "Realms" — never composite scores. Built with Expo (SDK 56) + React Native +
TypeScript + React Navigation. Most surfaces are still UI + mock content, but two realms now
read **real on-device data** (Physical via Health Connect, Digital per-app screen time via a
custom UsageStatsManager native module) and value/entitlement state lives behind a
server-authoritative service boundary (local stub for now). There is still no real
insight engine / on-device LLM / cloud backend — those remain stubbed. See **§This pass** below.

## Run
- `npm run web` (Expo web — fastest iteration; native modules degrade to honest "not available")
- `npm run android` (DEV CLIENT required — Health Connect + UsageStats are native; Expo Go can't load them)
- Build the dev client: `eas build --profile development --platform android` (see §This pass)
- Typecheck: `npx tsc --noEmit`

## Non-negotiable principles (DO NOT VIOLATE)
1. **NO composite scores anywhere.** No 0–100 grades, no letter grades, no overall wellbeing ring.
   Goal rings show progress against the USER'S OWN goal only.
2. **`activatedRealms` (in `src/state/AppStateContext.tsx`) is the single source of truth.**
   Onboarding AND Settings both write it; Dashboard, Sidebar, Today, and Insights all read it.
   Never branch realm UI off anything else.
3. **Strong / red status color ONLY in Environmental (AQI).** Everywhere else color is identity/
   accent, never judgment.
4. **Privacy-first framing** — "On-device 🔒" badging is the headline; cloud is opt-in via the
   just-in-time consent sheet (`src/components/ConsentSheet.tsx`).
5. Realms: Active = Physical, Emotional, Environmental, Digital. Coming-soon (disabled) = Social,
   Intellectual. **Permanently excluded — never add:** Financial, Spiritual (folded into Emotional),
   Occupational.
6. Bottom nav = exactly 3 tabs (Dashboard · Today · Insights). Profile lives in Settings, not a tab.

## Credits, tiering & reports
The RULES below are permanent. The value/entitlement STATE that backs them (balance, earns,
streak+grace, daily bonus, tier, report unlocks) is no longer plain UI state — it lives behind
the server-authoritative `entitlements` service (local stub). Report CONTENT is still MOCK (no
real LLM/cloud calls). See **§This pass → Architecture integrity** for the boundary.

7. **Credits are a spendable CURRENCY (✨ sparks), NEVER a score.** They must read as a wallet/
   balance — never a 0–100 grade or a progress ring that looks like "how well you're doing". The
   only bar allowed is the explicit *store-style* "saving up X / `reportCost` to unlock a report".
   Two earning paths:
   - **Showing up** (always earns, never gated on outcomes): mood check-in, journal entry, daily
     check-in (opening Today). Earns are idempotent per day via `earnedKeys` (`YYYY-MM-DD:kind`).
   - **Hitting goals** (positive framing only): step goal, per-app screen-time under target. A
     missed goal is **quiet** ("Not yet" / "a little over · no worries") — NEVER "you failed"/"0 earned".
8. **Streaks use silent grace days.** Default **2 per rolling (Mon-based) week**. A missed day is
   covered automatically and silently before the streak ever resets — the user never spends or
   remembers grace. `registerActiveDay()` owns this; grace budget resets when the week rolls over.
9. **Free (Basic) vs Premium tiering.** Free = insights are SHORT & on-device (canned stub) and
   limited to **1 question/day** (`canAskToday`/`recordAsk`), with a gentle "resets tomorrow" state.
   Premium = unlimited questions + freely/instantly generated reports (an accelerator, not a gate).
10. **In-depth reports = the premium feature, but credits UNLOCK them.** Spending `reportCost`
    sparks generates a report on the free+earn path (a real, complete door); Premium just gives
    more/faster (no spend, no wait). Report generation is STUBBED (`generateReport`) → an on-screen,
    PDF-style preview. Reports/sections scope off `activatedRealms`. **`reportCost` is a FIXED
    180 ✨ (`creditRules.reportCost`) — the single source of the price; use it everywhere, never
    hardcode a number. Always show the user's balance SEPARATELY from this price (never a bare
    unlabeled ✨ pill that could be read as the cost), and for Premium HIDE the price entirely
    ("generate freely") rather than showing a cost they won't pay.**
11. **Per-report cloud consent is the privacy-critical piece.** In-depth reports conceptually use a
    cloud AI, so: a **one-time disclosure** (`reportDisclosureSeen`; disclosure ≠ standing consent),
    then on EVERY generation a lightweight **consent sheet listing the specific derived metrics**
    ("🔒 Not retained") with a user-controlled **"Always allow (don't ask each time)"** toggle.
    Blanket consent is opt-in by the user, never defaulted on. Mirrored in the Privacy Center as
    **Cloud reports: Off / Ask each time / Always allow** (`cloudReportConsent`, separate from the
    existing `cloudAnswersMode`).
12. **Per-app screen-time goals** (Instagram / Facebook / YouTube) are about per-app *restraint*,
    not total-screen-time reduction. Neutral colors only (red stays AQI-only). Staying under earns ✨.

## This pass (native data + architecture integrity + gamification polish)
Adds real native data behind two existing realms, a tamper-resistant entitlements boundary, and
a calm gamification layer — all within the non-negotiables above. Requires a **new dev-client
build** (native code/config changed).

### UX + on-device persistence pass (Parts 1–4 — JS only, NO rebuild)
- **Persistent Sparks pill** lives in `TopAppBar` (rendered by the shared `Screen` scaffold), so it
  shows on EVERY in-app screen beside the Settings gear with the cyan glow. It taps to the Sparks
  hub (`Rewards` route) and reads the SAME mirrored ledger balance (`useAppState().credits`) — no
  separate source. The Sidebar also has a `✨ Sparks` entry to the same route. (Pre-auth screens —
  Splash / Login / Onboarding — intentionally omit it.)
- **Permission-feedback pattern** = `src/components/PermissionCard.tsx` (three honest states:
  `unset` value-first ask · `granted` "Connected 🔒" success · `denied` kind, reversible note with
  "Allow instead" — never a guilt-trip, never a dormant button). Used by every permission prompt
  (Health Connect in Physical, "grant usage access" in Digital). In Part 5 the granted/denied state
  is driven by the real `getGrantedPermissions()` result; the card UI is unchanged.
- **On-device persistence** (Part 3) — `src/services/localStore/` (thin async repository, swappable
  to expo-sqlite later) + `src/hooks/useLocalStore.ts`. Journal (create/edit/delete + history),
  mood check-ins (timestamps + real trend), manual activity sessions (start/pause/stop → logged),
  and local prefs (units, notifications) all PERSIST across restart. **NEVER synced, never enters
  the ledger** — raw wellness data stays on-device. `activatedRealms`/consent/report state persist
  via `AppStateContext`'s AsyncStorage.
- **Honest "coming soon"** (Part 4) — `src/components/NoticeSheet.tsx` (`useNotice()`) is a
  cross-platform info sheet (works on web, unlike `Alert.alert`). Backend-dependent taps RESPOND
  honestly without faking a backend: cloud report generation runs the REAL consent flow then shows
  "coming soon — backend not connected" and spends NO sparks (`ReportsScreen`); cross-device sync,
  Save-as-PDF, Help/About all show clear non-misleading notices. Never dormant, never faked.

### Carryover fixes
- **All generated content scopes off `activatedRealms`**, not just headers. Today's *Gentle
  suggestions*, *Insight of the day*, and Insights *Ask* suggested questions are each filtered so
  every realm a line draws from must be active (`mockData` declares per-item `realms`). With only
  Physical active, no air-quality / screen-time content surfaces. This is the recurring
  propagation-bug class — keep new content realm-tagged, never branch off anything but `activatedRealms`.
- **Report cost is one value, shown once.** `creditRules.reportCost` = **180 ✨** is the single
  source of the price (never hardcode 180). Balance is always rendered SEPARATELY from the price
  (`SparkBalance` / `SparkProgress` vs the `cost` label). Premium HIDES the price ("generate freely").

### Physical realm → real Health Connect data (PART 2)
- `react-native-health-connect` + its Expo config plugin (in `app.json plugins`). Manifest read
  permissions for Steps / Heart Rate / Sleep / Active Calories declared in `app.json android.permissions`.
- `src/services/health/healthConnect.ts` wraps init / availability / permission / today-read;
  `src/hooks/useHealthConnect.ts` drives it and refreshes on app foreground.
- **Permission model:** in-app runtime request for the four read types (Health Connect's own consent UI).
- **Honest states (never fake zeros):** `unavailable` / `update-required` / `needs-permission` /
  `no-data` / `ready`. A metric with no records renders `—`, not `0`. Goal ring = the user's own
  step goal only, no score. Data is a recent **snapshot** ("today", refreshes on reopen), not a live counter.

### Digital realm → real per-app screen time (PART 3, custom Kotlin Expo module)
- `modules/usage-stats/` — Expo Modules API (Kotlin) wrapping `UsageStatsManager`
  (`hasUsageAccess`, `openUsageAccessSettings`, `getUsageToday([packages])`). JS API at
  `modules/usage-stats/index.ts` via `requireOptionalNativeModule` → returns null off-Android so
  web/Expo Go degrade gracefully. `src/hooks/useUsageStats.ts` drives + foreground-refreshes it.
- **Permission model:** `PACKAGE_USAGE_STATS` is **special-access (appop), NOT a runtime popup.**
  We deep-link to `Settings.ACTION_USAGE_ACCESS_SETTINGS` with an in-app explanation, then detect
  the grant on foreground. Manifest declares the permission + `<queries>` for the 3 packages.
- Aggregates foreground "today" for Instagram (`com.instagram.android`), Facebook
  (`com.facebook.katana`), YouTube (`com.google.android.youtube`). ~20–30 min OS lag is expected
  (refresh on open, never real-time). Real usage feeds the per-app goals + spark-earning logic.
- Strava stays **display-only**, excluded from any insight/ML logic — unchanged.

### Architecture integrity — server-authoritative ledger (PART 0)
- Everything that affects value/entitlement — sparks balance, earn events, streak + grace, daily
  bonus, premium tier, report unlocks — is owned ONLY by the `entitlements` service
  (`src/services/entitlements/`: real `types.ts` contracts + `LocalEntitlementsService` stub).
  Screens read a MIRRORED snapshot via `AppStateContext` and forward mutations; they never treat
  local copies as the source of truth. A real HTTP backend implementing the same interface drops
  in with zero screen changes.
- Real validation rules in the stub: idempotent per-day earns (`earnedKeys`), balance-checked
  spends, once-per-day daily bonus, streak + silent weekly grace, premium gating, report-unlock
  accounting, server-side milestone evaluation. Mutations are serialized (transactional boundary).
- **STILL STUBBED / pending real backend (every spot tagged `SERVER-STUB:`):** (1) the clock — we
  use the device clock and add a backward-rollback guard (`highWaterDay`); a FORWARD clock jump
  can't be defended client-side. (2) Persistence integrity — AsyncStorage is editable/clearable;
  the server must be durable so clearing app data can't mint sparks or reset claims. (3) Premium —
  `mockSetTier` flips tier with no purchase check; the real server must verify a Play Billing token.
- **Privacy is part of integrity:** raw wellness data (health, mood, journal, screen-time detail)
  STAYS ON-DEVICE and NEVER enters the ledger. Only integrity-critical ledger state + minimized,
  consented derived metrics are server concerns. No backdoors, no shipped "always premium" flag.

### Gamification polish (PART 4 — calm, no manipulation)
- Motion lives in `src/components/celebrate.tsx` (AnimatedNumber count-up, SoftConfetti, Glow,
  Burst, CelebrationModal) + `credits.tsx` (balance pulse/shimmer, breathing streak flame, EarnRow
  check-pop). All brief and settling — never frantic.
- *Ways to earn today* (Rewards) is a light daily-quest list: clear done/undone, satisfying check
  on completion; undone items stay quiet/neutral (never red, "failed", or a countdown).
- **Milestones** (`MilestoneHost`, mounted app-wide): one-time positive moments (first check-in,
  first week, 25 check-ins, first report), evaluated server-side. Celebratory when reached; never a
  countdown, never comparative, never guilt. First-report is owned by the Reports spend ceremony.
- **Spend ceremony:** unlocking a report plays a brief rewarding moment, then opens the report
  (generation stays STUBBED; per-report consent sheet + "always allow" still gate the stub).
- **Daily bonus** (`DailyBonus`): a GUARANTEED once-per-day gift for showing up
  (`creditRules.dailyBonus` ✨, FIXED). Only the FLAVOR rotates (`dailyBonusFlavors`), chosen
  **deterministically by day index — never randomized**. NOT a wheel/gamble/loot box: no odds, no
  "you could win", no loss, no real-money value. Once-per-day is enforced server-authoritatively
  (device clock not trusted).

### Soft-dark + neon re-skin + Engagement Level (presentation pass)
A theme-only re-skin (no logic/nav/data changes) plus ONE new UI element.
- **Centralized multi-theme tokens** in `src/theme/theme.ts`: original palette preserved as
  `light`; new soft-dark palette `dark` is the **active/default**. The `colors`/`gradients`/
  `shadow`/`type` static exports bind to the active theme, so every existing `import { colors }`
  call-site re-skins from one source. **No hardcoded colors anywhere outside `theme.ts`** (verified
  by grep). `ThemeProvider`/`useTheme()` (`ThemeContext.tsx`) expose the structure; a live Settings
  toggle is intentionally left "ready to wire" (StyleSheets are built at load against the active
  theme — flipping live needs a per-StyleSheet refactor). Settings → Theme reads "Dark · default".
- **Dark tokens (exact, for parity):** canvas `#0D0D14`, card `#16161F`, elevated `#1E1E2A`,
  border `#2A2A38`, text `#ECECF4`/`#9A9AB0`/`#6E6E84`, **neon cyan `#2DE2E6`** (primary accent),
  **neon magenta `#FF3DCB`** (celebration/level/spark), hero gradient cyan→magenta.
- **Neon discipline:** neon only on sparks, the Level + XP bar, streak flame, CTAs, key progress
  fills, active tab/toggle. Glows use `glow()` (colored shadow) PLUS a low-opacity accent border as
  an Android fallback (colored shadows are unreliable there). **Strong red/orange stays AQI-only;**
  the destructive Delete button keeps its (pre-existing) red as an affordance, not a wellness verdict.
- **Dark correctness:** light status bar + dark nav theme (no white flash), dark splash, hairline
  borders on cards (shadows are invisible on dark), dark-text-on-neon (`colors.onAccent`) for CTAs,
  off-white-on-dark-panel (`colors.onHero`) for hero headers (which use the calm dark `heroSurface`
  gradient, not the bright cyan→magenta fill).
- **NEW — Engagement Level** (`src/components/level.tsx`: `LevelCard` prominent on Sparks +
  `LevelBadge` compact for headers). Level number + name (e.g. "Level 3 · Consistent") + cyan→magenta
  XP bar toward the next level, with a soft glow and a brief level-up pulse. **GUARDRAIL: engagement
  ONLY** — derived (`computeEngagementLevel` in `src/services/entitlements/level.ts`) from the
  authoritative ledger's `lifetimeEarned` (new monotonic field — positive earns only, spends never
  reduce it) + `showUpCount`. It lives behind the SAME entitlements boundary as the sparks balance
  (read via `useAppState().level`), is NEVER derived from health/mood/sleep/screen-time, and never
  reads as a wellbeing grade — same "currency, not a score" rule as sparks. `levelTiers` (names +
  XP thresholds) live in `mockData.ts`.

### Anti-manipulation DECISION (deliberate, do not revisit)
Sparks remain **unlock-only currency** — earnable by showing up / hitting your own goals, spendable
only to UNLOCK reports. We deliberately DO NOT add: spin-the-wheel / randomized-odds rewards / loot
boxes, leaderboards or social comparison, streak-loss or loss-framing, countdown pressure, or
convertibility to a real-money price discount. Reasons: anti-manipulation (the product's privacy/
kindness ethos) AND Google Play policy risk (loot-box odds disclosure + real-money/billing rules).

## Layout
- `src/state/` — shared UI state (single source of truth) + AsyncStorage; MIRRORS the entitlements snapshot
- `src/services/entitlements/` — server-authoritative ledger boundary (`types.ts` contracts + `LocalEntitlementsService` stub)
- `src/services/health/` — `healthConnect.ts` (Health Connect wrapper) · `src/hooks/` — `useHealthConnect` / `useUsageStats` (foreground-refreshing) · `useLocalStore` (journal/mood/sessions/prefs)
- `src/services/localStore/` — on-device repository (journal, mood, activity sessions, local prefs); AsyncStorage today, swappable to expo-sqlite. NEVER synced, never enters the ledger
- `modules/usage-stats/` — custom Kotlin Expo module (UsageStatsManager) + JS API
- `src/data/` — `realms.ts` (registry) · `mockData.ts` (THE single mock-content source; persona Aanya Sharma; credit rules/seed, per-app usage, report sections) · `time.ts` (day/week keys for streaks + earn idempotency)
- `src/theme/` — `theme.ts` (centralized MULTI-THEME design tokens: `light` + `dark` palettes, **dark is active/default**; `colors`/`gradients`/`shadow`/`type` static exports are bound to the active theme so every call-site re-skins in one place; `glow()` helper for neon halos; Plus Jakarta Sans) · `ThemeContext.tsx` (`ThemeProvider` + `useTheme()` — structure for a future runtime toggle)
- `src/navigation/` — RootNavigator (+ Rewards/Reports/ReportPreview routes) · MainNavigator (Drawer→Tabs) · Sidebar · BottomTabs
- `src/components/` — ui · charts (react-native-svg) · domain · credits (SparkBalance/StreakBadge/SparkProgress/EarnRow) · level (LevelCard/LevelBadge — engagement Level, neon XP bar) · celebrate (AnimatedNumber/SoftConfetti/Glow/Burst/CelebrationModal) · DailyBonus · MilestoneHost (mounted in `App.tsx`) · TopAppBar (persistent Sparks pill) · Screen · PermissionCard (3-state permission feedback) · NoticeSheet (`useNotice()` — cross-platform "coming soon"/info) · JournalEditor · ConsentSheet (subject `answers`|`reports`) · ReportConsentSheet (disclosure + per-report consent)
- `src/screens/` — Splash, auth, onboarding, dashboard, today, insights, realms/*, settings/*, rewards (Sparks hub), reports (Reports + ReportPreview)
