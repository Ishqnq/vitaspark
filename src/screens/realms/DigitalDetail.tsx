/**
 * Digital Wellbeing realm detail (§7.10).
 *  passive screen-time summary · category breakdown (Entertainment / Social /
 *  Productivity with legend) · ring against a USER-SET GOAL only (neutral
 *  colors, NEVER red) · "how this connects".
 * NO manual tracker here — passive data is the OS's job.
 *
 * Per-app goals read REAL foreground usage via the custom UsageStatsManager module
 * (§ Prompt PART 3, `useUsageStats`) with an honest "grant usage access" state when
 * it isn't available yet. The day/week summary + category breakdown above remain
 * mock seed (no aggregate-total API wired). Real per-app usage feeds spark earning.
 */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Card, PrimaryButton, SectionLabel } from '../../components/ui';
import { HowThisConnects } from '../../components/domain';
import { GoalRing, StackedBar } from '../../components/charts';
import { useAppState } from '../../state/AppStateContext';
import { useUsageStats, UsageStatus } from '../../hooks/useUsageStats';
import { dayKey } from '../../data/time';
import { digital, appScreenTime, creditRules } from '../../data/mockData';

/** Honest state when real per-app usage isn't available yet (§ Prompt PART 3). */
function UsageAccessState({ status, onOpen }: { status: UsageStatus; onOpen: () => void }) {
  if (status === 'loading') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
        <ActivityIndicator color={colors.primary} />
        <Text style={type.bodyMuted}>Checking usage access…</Text>
      </View>
    );
  }
  if (status === 'unsupported') {
    return (
      <Text style={type.bodyMuted}>
        Per-app screen time uses an Android-only module. Run the Android dev build to see your real usage here.
      </Text>
    );
  }
  // needs-access
  return (
    <View>
      <Text style={type.bodyMuted}>
        To summarise your per-app screen time, grant “Usage access” in system Settings. It’s a one-time toggle, not a
        popup — your breakdown is computed on-device 🔒 and never leaves your phone.
      </Text>
      <View style={{ marginTop: spacing.md }}>
        <PrimaryButton label="Grant usage access" onPress={onOpen} />
      </View>
    </View>
  );
}

export default function DigitalDetail() {
  const d = digital;
  const progress = d.todayHours / d.goalHours;
  const segments = d.categories.map((c) => ({ value: c.hours, color: colors[c.color] }));
  const { screenTimeGoals, setScreenTimeGoal, hasEarned, claimGoal } = useAppState();
  const { status: usageStatus, usageByKey, openSettings: openUsageSettings } = useUsageStats();
  const today = dayKey();

  return (
    <>
      <Text style={type.bodyMuted}>{d.statusLine}</Text>

      {/* Goal ring — against the user's OWN goal only, neutral colors, never red */}
      <Card>
        <SectionLabel>Screen time vs your goal</SectionLabel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
          <GoalRing progress={progress} color={colors.screen} size={116} stroke={12}>
            <Text style={type.h1}>{d.todayHours}h</Text>
            <Text style={type.small}>of {d.goalHours}h</Text>
          </GoalRing>
          <View style={{ flex: 1 }}>
            <Text style={type.body}>
              You’re {d.todayHours > d.goalHours ? 'a little above' : 'within'} the goal you set.
            </Text>
            <Text style={[type.small, { marginTop: 4 }]}>
              This is your line, not a verdict — screen time isn’t good or bad on its own.
            </Text>
          </View>
        </View>
      </Card>

      {/* Category breakdown with legend */}
      <Card>
        <SectionLabel>Where it went today</SectionLabel>
        <View style={{ marginVertical: spacing.md }}>
          <StackedBar segments={segments} width={290} height={16} />
        </View>
        {d.categories.map((c) => (
          <View key={c.key} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: colors[c.color] }]} />
            <Text style={[type.body, { flex: 1 }]}>{c.label}</Text>
            <Text style={type.h3}>{c.hours}h</Text>
          </View>
        ))}
      </Card>

      {/* Weekly passive summary */}
      <Card>
        <SectionLabel>This week</SectionLabel>
        <View style={styles.weekRow}>
          {d.series.map((h, i) => {
            const max = Math.max(...d.series);
            return (
              <View key={i} style={styles.weekCol}>
                <View style={styles.weekTrack}>
                  <View style={[styles.weekFill, { height: `${(h / max) * 100}%` }]} />
                </View>
                <Text style={type.small}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</Text>
              </View>
            );
          })}
        </View>
        <Text style={[type.small, { marginTop: spacing.sm }]}>Passively measured · stays on your phone 🔒</Text>
      </Card>

      {/* Per-app goals — restraint per app, NOT total-screen-time reduction.
          Neutral colors only (red stays reserved for AQI). Staying under earns ✨. */}
      <Card>
        <SectionLabel>Per-app goals</SectionLabel>
        <Text style={[type.small, { marginBottom: spacing.md }]}>
          Set a gentle daily limit for the apps that pull at you. Staying under earns a few sparks — going over just
          stays quiet.
        </Text>
        {usageStatus !== 'ready' ? (
          <UsageAccessState status={usageStatus} onOpen={openUsageSettings} />
        ) : (
        appScreenTime.apps.map((app, i) => {
          const goal = screenTimeGoals[app.key] ?? app.goalMin;
          const used = usageByKey[app.key] ?? 0; // real foreground minutes today
          const under = used <= goal;
          const pct = Math.min(used / goal, 1);
          const earned = hasEarned(`${today}:goal:app:${app.key}`);
          return (
            <View key={app.key} style={[styles.appRow, i > 0 && styles.appBorder]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Text style={{ fontSize: 20, width: 26, textAlign: 'center' }}>{app.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={type.body}>{app.label}</Text>
                  <Text style={type.small}>
                    {used}m today · goal {goal}m
                  </Text>
                </View>
                {/* goal stepper */}
                <View style={styles.stepper}>
                  <Pressable onPress={() => setScreenTimeGoal(app.key, Math.max(5, goal - 5))} hitSlop={6} style={styles.stepBtn}>
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepVal}>{goal}m</Text>
                  <Pressable onPress={() => setScreenTimeGoal(app.key, goal + 5)} hitSlop={6} style={styles.stepBtn}>
                    <Text style={styles.stepText}>＋</Text>
                  </Pressable>
                </View>
              </View>

              {/* neutral progress vs target — never red */}
              <View style={styles.appTrack}>
                <View
                  style={[
                    styles.appFill,
                    { width: `${pct * 100}%`, backgroundColor: under ? colors.screen : colors.inkFaint },
                  ]}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={[type.small, { color: under ? colors.emerald : colors.inkMuted }]}>
                  {under ? `Under your goal — nice` : `A little over today · no worries`}
                </Text>
                {under ? (
                  earned ? (
                    <Text style={[type.small, { color: colors.emerald }]}>＋{creditRules.goal.appGoal} ✨ ✓</Text>
                  ) : (
                    <Pressable
                      onPress={() => claimGoal(`app:${app.key}`, creditRules.goal.appGoal)}
                      style={({ pressed }) => [styles.claimBtn, pressed && { opacity: 0.85 }]}
                    >
                      <Text style={styles.claimText}>Claim ＋{creditRules.goal.appGoal} ✨</Text>
                    </Pressable>
                  )
                ) : null}
              </View>
            </View>
          );
        })
        )}
      </Card>

      <HowThisConnects text={d.howThisConnects} />
    </>
  );
}

const styles = StyleSheet.create({
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 110, marginTop: spacing.sm },
  weekCol: { alignItems: 'center', gap: 6, flex: 1 },
  weekTrack: { width: 14, height: 80, backgroundColor: colors.surfaceMuted, borderRadius: 7, justifyContent: 'flex-end', overflow: 'hidden' },
  weekFill: { width: '100%', backgroundColor: colors.screen, borderRadius: 7 },
  appRow: { paddingVertical: spacing.md },
  appBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.primary },
  stepVal: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.ink, width: 34, textAlign: 'center' },
  appTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden', marginTop: spacing.md },
  appFill: { height: '100%', borderRadius: 4 },
  claimBtn: { backgroundColor: colors.primary, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 6 },
  claimText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.onAccent, fontWeight: '600' },
});
