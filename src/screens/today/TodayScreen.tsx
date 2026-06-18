/**
 * Today (§7.5). Organized BY TIME (distinct from Dashboard's by-realm view):
 *   today's snapshot · the single insight of the day · quick log ·
 *   gentle, non-prescriptive suggestions.
 * Scoped to activatedRealms (§3.2).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, SectionLabel } from '../../components/ui';
import { ConfidenceBadge, MiniStat } from '../../components/domain';
import { DailyBonus } from '../../components/DailyBonus';
import { Sparkline } from '../../components/charts';
import { useAppState } from '../../state/AppStateContext';
import { useHealthConnect } from '../../hooks/useHealthConnect';
import { useMoodHistory } from '../../hooks/useLocalStore';
import { MoodValue } from '../../services/localStore';
import { RealmId } from '../../data/realms';
import { dayKey } from '../../data/time';
import { today, insights, creditRules } from '../../data/mockData';

// Which realm each snapshot tile belongs to (for scoping by activatedRealms).
const SNAPSHOT_REALM: Record<string, RealmId> = {
  steps: 'physical',
  sleep: 'physical',
  mood: 'emotional',
  screen: 'digital',
};

const MOODS = [
  { key: 'low', emoji: '😞', label: 'Low' },
  { key: 'okay', emoji: '😐', label: 'Okay' },
  { key: 'good', emoji: '🙂', label: 'Good' },
] as const;

export default function TodayScreen() {
  const navigation = useNavigation<any>();
  const { activatedRealms, hasEarned, logShowUp } = useAppState();
  const { data: health, status: healthStatus } = useHealthConnect();
  const { add: addMood } = useMoodHistory();
  const [mood, setMood] = useState<string | null>(null);

  // Opening Today counts as a daily check-in — a "showing up" earn (idempotent).
  useEffect(() => {
    logShowUp('open');
  }, [logShowUp]);

  const moodEarned = hasEarned(`${dayKey()}:mood`);

  // Real Health Connect values behind the existing snapshot tiles. When Health
  // Connect isn't ready we show "—", never a fake zero. Screen/mood stay as-is
  // (mood is on-device emotional; total screen time is a separate mock surface).
  const healthReady = healthStatus === 'ready' || healthStatus === 'no-data';
  const valueOverride: Record<string, string | undefined> = {
    steps: healthReady ? (health?.steps != null ? health.steps.toLocaleString() : '—') : undefined,
    sleep: healthReady ? (health?.sleepHours != null ? `${health.sleepHours} h` : '—') : undefined,
  };

  const snapshot = today.snapshot.filter((s) => activatedRealms.includes(SNAPSHOT_REALM[s.key]));

  // Gentle suggestions are scoped to active realms too (§3.2) — only show a
  // suggestion when every realm it draws from is activated.
  const suggestions = today.suggestions.filter((s) => s.realms.every((r) => activatedRealms.includes(r)));

  // The single insight of the day: best-confidence one fully within active realms.
  const scoped = insights
    .filter((i) => i.realms.every((r) => activatedRealms.includes(r)))
    .sort((a, b) => rank(b.confidence) - rank(a.confidence));
  const insightOfDay = scoped[0];

  return (
    <Screen title="Today">
      <View>
        <Text style={type.label}>{today.dateLabel}</Text>
        <Text style={type.display}>{today.greeting}</Text>
      </View>

      {/* Daily bonus — guaranteed once-a-day gift for showing up (not a wheel) */}
      <DailyBonus />

      <View>
        <SectionLabel>Today’s snapshot</SectionLabel>
        {snapshot.length > 0 ? (
          <View style={styles.grid}>
            {snapshot.map((s) => (
              <MiniStat key={s.key} label={s.label} value={valueOverride[s.key] ?? s.value} accent={colors[s.accent]} />
            ))}
          </View>
        ) : (
          <Card>
            <Text style={type.bodyMuted}>Activate a realm to see your daily snapshot.</Text>
          </Card>
        )}
      </View>

      <View>
        <SectionLabel>Insight of the day</SectionLabel>
        {insightOfDay ? (
          <Pressable onPress={() => navigation.navigate('Insights')}>
            <Card>
              <Text style={type.h3}>{insightOfDay.statement}</Text>
              <View style={{ marginVertical: spacing.md }}>
                <Sparkline data={insightOfDay.series.map((v) => v + 2)} color={colors.primary} width={260} height={42} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <ConfidenceBadge level={insightOfDay.confidence} />
                <Text style={[type.small, { color: colors.primary }]}>See evidence →</Text>
              </View>
            </Card>
          </Pressable>
        ) : (
          <Card>
            <Text style={type.bodyMuted}>
              Nothing solid to surface yet across your realms. We’ll keep watching, quietly.
            </Text>
          </Card>
        )}
      </View>

      {activatedRealms.includes('emotional') ? (
        <View>
          <SectionLabel>Quick log</SectionLabel>
          <Card>
            <Text style={type.h3}>How’s today feeling?</Text>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <Pressable
                  key={m.key}
                  onPress={() => {
                    setMood(m.key);
                    addMood(m.key as MoodValue); // persists on-device with a timestamp
                    logShowUp('mood'); // showing up always earns (idempotent per day)
                  }}
                  style={({ pressed }) => [
                    styles.moodBtn,
                    mood === m.key && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={{ fontSize: 28 }}>{m.emoji}</Text>
                  <Text style={[type.small, mood === m.key && { color: colors.primary }]}>{m.label}</Text>
                </Pressable>
              ))}
            </View>
            {mood ? (
              <Text style={[type.small, { marginTop: spacing.md, color: colors.emerald }]}>
                Saved on-device 🔒{moodEarned ? `  ·  ＋${creditRules.showUp.mood} ✨` : ''}
              </Text>
            ) : null}
          </Card>
        </View>
      ) : null}

      <View>
        <SectionLabel>Gentle suggestions</SectionLabel>
        <Card>
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((s, i) => (
                <View key={i} style={[styles.suggestion, i > 0 && styles.suggestionBorder]}>
                  <Text style={styles.suggestionDot}>•</Text>
                  <Text style={[type.body, { flex: 1 }]}>{s.text}</Text>
                </View>
              ))}
              <Text style={[type.small, { marginTop: spacing.sm, fontStyle: 'italic' }]}>
                Suggestions, never instructions. Take what helps.
              </Text>
            </>
          ) : (
            <Text style={type.bodyMuted}>Activate a realm to see gentle suggestions.</Text>
          )}
        </Card>
      </View>
    </Screen>
  );
}

function rank(c: string) {
  return c === 'consistent' ? 3 : c === 'emerging' ? 2 : 1;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  moodRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  moodBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    borderRadius: radii.tile,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  suggestion: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.md },
  suggestionBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  suggestionDot: { color: colors.primary, fontSize: 18, lineHeight: 22 },
});
