/**
 * Sparks — the credits hub (§ Prompt A.1/A.2 + PART 4 polish).
 *
 * Credits are a spendable CURRENCY, never a wellbeing score: a balance, a
 * streak, a daily bonus, a light daily-quest list ("ways to earn today"), a
 * "saving up toward a report" store bar, and a "how you earned" history. Tone
 * stays encouraging — missed goals are quiet, never shamed. Everything scopes off
 * the single `activatedRealms` state, and goal earns use REAL Health Connect /
 * UsageStats data (honest "connect" states when a source isn't available yet).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, SectionLabel } from '../../components/ui';
import { StreakBadge, SparkProgress, EarnRow } from '../../components/credits';
import { LevelCard, LevelBadge } from '../../components/level';
import { DailyBonus } from '../../components/DailyBonus';
import { Burst, useBurst } from '../../components/celebrate';
import { useAppState } from '../../state/AppStateContext';
import { useHealthConnect } from '../../hooks/useHealthConnect';
import { useUsageStats } from '../../hooks/useUsageStats';
import { dayKey } from '../../data/time';
import { appScreenTime, creditRules, physical } from '../../data/mockData';

export default function RewardsScreen() {
  const navigation = useNavigation<any>();
  const { credits, streak, level, creditHistory, activatedRealms, screenTimeGoals, hasEarned, logShowUp, claimGoal } =
    useAppState();
  const { data: health, status: healthStatus } = useHealthConnect();
  const { status: usageStatus, usageByKey } = useUsageStats();
  const { token, burst } = useBurst();
  const today = dayKey();

  const hasEmotional = activatedRealms.includes('emotional');
  const hasPhysical = activatedRealms.includes('physical');
  const hasDigital = activatedRealms.includes('digital');

  // Showing up — always earns, never gated on outcomes.
  const showUp = [
    { kind: 'mood' as const, emoji: '🙂', label: 'Mood check-in', amount: creditRules.showUp.mood, show: hasEmotional },
    { kind: 'journal' as const, emoji: '📓', label: 'Journal entry', amount: creditRules.showUp.journal, show: hasEmotional },
    { kind: 'open' as const, emoji: '☀️', label: 'Daily check-in', amount: creditRules.showUp.open, show: true },
  ].filter((r) => r.show);

  // Hitting goals — positive only; measured against REAL data when available.
  const healthReady = healthStatus === 'ready' || healthStatus === 'no-data';
  const realSteps = health?.steps ?? null;
  const stepsMet = realSteps != null && realSteps >= physical.goals.steps;
  const usageReady = usageStatus === 'ready';

  const claimWithBurst = async (goalKey: string, amount: number) => {
    const res = await claimGoal(goalKey, amount);
    if (res.ok) burst(); // gentle goal-hit celebration
  };

  return (
    <Screen title="Sparks" showBack overlay={<Burst token={token} />}>
      {/* Balance — clearly a wallet, not a score */}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={type.label}>Your spark balance</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 4 }}>
              <Text style={styles.bigSpark}>✨</Text>
              <Text style={type.statBig}>{credits}</Text>
              <Text style={[type.body, { marginBottom: 6, color: colors.inkMuted }]}>sparks</Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 8 }}>
            <LevelBadge level={level} />
            <StreakBadge count={streak.count} />
          </View>
        </View>
        <Text style={[type.small, { marginTop: spacing.sm }]}>
          Sparks are a spendable currency you earn by showing up — not a grade. Spend them to unlock in-depth reports.
        </Text>
        <View style={{ marginTop: spacing.lg }}>
          <SparkProgress amount={credits} target={creditRules.reportCost} />
        </View>
      </Card>

      {/* Engagement level — reflects showing up over time, NOT a wellbeing score */}
      <LevelCard level={level} />

      {/* Daily bonus — guaranteed, calm, once per day (not a wheel) */}
      <DailyBonus />

      {/* Streak — grace days are silent, so this never punishes a hard week */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>🔥 {streak.count}-day streak</Text>
            <Text style={[type.small, { marginTop: 4 }]}>
              We keep up to {creditRules.graceDaysPerWeek} grace days a week for you — a missed day on a hard week won’t
              break it. No need to remember or spend anything.
            </Text>
          </View>
        </View>
      </Card>

      {/* Ways to earn today — a light daily-quest list (done/undone, never red) */}
      <View>
        <SectionLabel>Ways to earn today</SectionLabel>
        <Card>
          <Text style={[type.label, { color: colors.primary }]}>Showing up</Text>
          {showUp.map((r) => {
            const earned = hasEarned(`${today}:${r.kind}`);
            return (
              <EarnRow
                key={r.kind}
                emoji={r.emoji}
                label={r.label}
                amount={r.amount}
                state={earned ? 'earned' : 'claimable'}
                onClaim={() => logShowUp(r.kind)}
              />
            );
          })}

          {hasPhysical || hasDigital ? (
            <>
              <View style={styles.divider} />
              <Text style={[type.label, { color: colors.primary }]}>Hitting goals</Text>

              {hasPhysical ? (
                <EarnRow
                  emoji="🚶"
                  label="Meet your step goal"
                  sub={
                    realSteps != null
                      ? `${realSteps.toLocaleString()} of ${physical.goals.steps.toLocaleString()} steps`
                      : 'Connect Health Connect to track this'
                  }
                  amount={creditRules.goal.steps}
                  state={hasEarned(`${today}:goal:steps`) ? 'earned' : stepsMet ? 'claimable' : 'quiet'}
                  onClaim={() => claimWithBurst('steps', creditRules.goal.steps)}
                />
              ) : null}

              {hasDigital && usageReady
                ? appScreenTime.apps.map((app) => {
                    const goal = screenTimeGoals[app.key] ?? app.goalMin;
                    const used = usageByKey[app.key] ?? 0;
                    const met = used <= goal;
                    const earned = hasEarned(`${today}:goal:app:${app.key}`);
                    return (
                      <EarnRow
                        key={app.key}
                        emoji={app.emoji}
                        label={`Stay under your ${app.label} goal`}
                        sub={`${used}m of ${goal}m today`}
                        amount={creditRules.goal.appGoal}
                        state={earned ? 'earned' : met ? 'claimable' : 'quiet'}
                        onClaim={() => claimWithBurst(`app:${app.key}`, creditRules.goal.appGoal)}
                      />
                    );
                  })
                : null}
              {hasDigital && !usageReady ? (
                <Text style={[type.small, { marginTop: spacing.sm }]}>
                  Grant usage access in the Digital realm to earn from per-app goals.
                </Text>
              ) : null}
            </>
          ) : null}
        </Card>
        <Text style={[type.small, { marginTop: spacing.sm, fontStyle: 'italic' }]}>
          Goals you haven’t met just stay quiet — no “you failed”, ever.
        </Text>
      </View>

      {/* How you earned */}
      <View>
        <SectionLabel>How you earned</SectionLabel>
        <Card>
          {creditHistory.length === 0 ? (
            <Text style={type.bodyMuted}>Nothing yet — earn your first sparks above.</Text>
          ) : (
            creditHistory.map((ev, i) => (
              <View key={ev.id} style={[styles.histRow, i > 0 && styles.histBorder]}>
                <View style={{ flex: 1 }}>
                  <Text style={type.body}>{ev.label}</Text>
                  <Text style={type.small}>{ev.dateLabel}</Text>
                </View>
                <Text style={[styles.histAmt, { color: ev.amount >= 0 ? colors.emerald : colors.inkMuted }]}>
                  {ev.amount >= 0 ? `＋${ev.amount}` : `−${Math.abs(ev.amount)}`} ✨
                </Text>
              </View>
            ))
          )}
        </Card>
      </View>

      <View style={{ alignItems: 'center', marginTop: spacing.xs }}>
        <Text style={[type.small, { color: colors.primary }]} onPress={() => navigation.navigate('Reports')}>
          Spend sparks on an in-depth report →
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bigSpark: { fontSize: 26, marginBottom: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  histRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  histBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  histAmt: { fontFamily: type.h3.fontFamily, fontSize: 14 },
});
