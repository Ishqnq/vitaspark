/**
 * Insights (§7.6) — Ask is merged in here.
 *  - Persistent header: "Using only your activated realms: …" (scopes everything).
 *  - Correlational insights with full evidence (statement, chart, factors,
 *    confidence, sources, feedback) — scoped to activatedRealms.
 *  - Ask: conversational area, example questions, data citations, and the
 *    signature just-in-time cloud-answers consent sheet before any cloud call.
 *    Ask is scoped to the user's OWN data only.
 */
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, Pill, SectionLabel } from '../../components/ui';
import { InsightCard } from '../../components/domain';
import { SparkProgress } from '../../components/credits';
import { ConsentSheet } from '../../components/ConsentSheet';
import { useAppState } from '../../state/AppStateContext';
import { getRealm, orderRealms } from '../../data/realms';
import { insights, suggestedQuestions, creditRules } from '../../data/mockData';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
  onDevice?: boolean;
}

export default function InsightsScreen() {
  const navigation = useNavigation<any>();
  const { activatedRealms, cloudAnswersMode, setCloudAnswersMode, tier, credits, canAskToday, recordAsk } =
    useAppState();
  const realms = orderRealms(activatedRealms);
  const blocked = !canAskToday(); // Free (Basic): 1 question/day

  const scopedInsights = useMemo(
    () => insights.filter((i) => i.realms.every((r) => activatedRealms.includes(r))),
    [activatedRealms]
  );

  // Suggested questions are scoped to active realms too (§3.2) — never offer a
  // question that references a deactivated realm.
  const scopedQuestions = useMemo(
    () => suggestedQuestions.filter((q) => q.realms.every((r) => activatedRealms.includes(r))),
    [activatedRealms]
  );

  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [consentVisible, setConsentVisible] = useState(false);
  const pendingQuestion = useRef<string | null>(null);

  const answer = (q: string, viaCloud: boolean) => {
    recordAsk(); // counts toward the free daily limit
    // Generated content is scoped to activatedRealms (§3.2) — the answer is
    // derived from the best realm-scoped insight, so a deactivated realm never
    // leaks into the reply. Falls back to a gentle, realm-named message.
    const top = [...scopedInsights].sort((a, b) => rank(b.confidence) - rank(a.confidence))[0];
    const realmNames = realms.map((r) => getRealm(r).name);
    const text = top
      ? viaCloud
        ? `Looking across your week: ${top.statement} ${top.detail}`
        : `On-device summary: ${top.detail} Not enough to be certain — just worth noticing.`
      : realmNames.length
      ? `Nothing solid yet across your activated realms (${realmNames.join(', ')}). I’ll keep watching, quietly — nothing to do.`
      : 'Activate a realm and I’ll start looking for gentle patterns in your own data.';
    setMessages((prev) => [
      ...prev,
      { id: `u${Date.now()}`, role: 'user', text: q },
      {
        id: `a${Date.now()}`,
        role: 'assistant',
        onDevice: !viaCloud,
        text,
        sources: top ? top.sources.filter((s) => realmNames.includes(s)) : realmNames,
      },
    ]);
  };

  const ask = (q: string) => {
    if (!q.trim()) return;
    if (blocked) return; // free daily limit reached — UI shows the reset state
    setDraft('');
    if (cloudAnswersMode === 'always') {
      answer(q, true);
    } else if (cloudAnswersMode === 'off') {
      answer(q, false); // stay on-device
    } else {
      // 'ask' → just-in-time consent before any cloud call
      pendingQuestion.current = q;
      setConsentVisible(true);
    }
  };

  const onConsentChoose = (mode: typeof cloudAnswersMode) => {
    setCloudAnswersMode(mode);
    setConsentVisible(false);
    const q = pendingQuestion.current;
    pendingQuestion.current = null;
    if (q) answer(q, mode !== 'off');
  };

  return (
    <Screen title="Insights">
      <View>
        <Text style={type.display}>Insights</Text>
      </View>

      {/* Persistent scope header */}
      <View style={styles.scope}>
        <Text style={[type.small, { color: colors.primary }]}>Using only your activated realms</Text>
        <Text style={[type.body, { marginTop: 2 }]}>
          {realms.length ? realms.map((r) => getRealm(r).name).join(' · ') : 'No realms activated yet'}
        </Text>
      </View>

      {/* Ask */}
      <View>
        <SectionLabel>Ask</SectionLabel>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[type.bodyMuted, { flex: 1 }]}>Ask about your own data. Answers cite the realms they draw from.</Text>
            <View style={[styles.tierBadge, tier === 'premium' && { backgroundColor: colors.primary }]}>
              <Text style={[styles.tierText, tier === 'premium' && { color: colors.onAccent }]}>
                {tier === 'premium' ? '⭐ Premium' : 'Basic'}
              </Text>
            </View>
          </View>

          {blocked ? (
            <View style={styles.resetCard}>
              <Text style={{ fontSize: 22 }}>🌙</Text>
              <Text style={[type.h3, { marginTop: 4 }]}>That’s today’s question</Text>
              <Text style={[type.small, { marginTop: 2 }]}>
                Basic includes one on-device question a day. It resets tomorrow — or unlock an in-depth report below.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.askRow}>
                <TextInput
                  style={styles.askInput}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Why was my mood lower this week?"
                  placeholderTextColor={colors.inkFaint}
                  onSubmitEditing={() => ask(draft)}
                  returnKeyType="send"
                />
                <Pressable onPress={() => ask(draft)} style={styles.send}>
                  <Text style={{ color: colors.onAccent, fontFamily: type.h3.fontFamily }}>↑</Text>
                </Pressable>
              </View>

              {scopedQuestions.length > 0 ? (
                <View style={styles.suggestions}>
                  {scopedQuestions.map((q) => (
                    <Pill key={q.text} label={q.text} onPress={() => ask(q.text)} />
                  ))}
                </View>
              ) : null}
              {tier === 'free' ? (
                <Text style={[type.small, { marginTop: spacing.sm, fontStyle: 'italic' }]}>
                  Basic answers are short and on-device. One question a day.
                </Text>
              ) : null}
            </>
          )}

          {messages.map((m) =>
            m.role === 'user' ? (
              <View key={m.id} style={styles.userBubble}>
                <Text style={[type.body, { color: colors.onAccent }]}>{m.text}</Text>
              </View>
            ) : (
              <View key={m.id} style={styles.aiBubble}>
                <Text style={type.body}>{m.text}</Text>
                <View style={styles.cite}>
                  <Text style={[type.small, { color: m.onDevice ? colors.emerald : colors.primary }]}>
                    {m.onDevice ? '🔒 Answered on-device' : '☁️ Cloud answer'}
                  </Text>
                  {m.sources?.length ? (
                    <Text style={[type.small, { marginLeft: 6 }]}>· {m.sources.join(', ')}</Text>
                  ) : null}
                </View>
              </View>
            )
          )}

          <Text style={[type.small, { marginTop: spacing.md }]}>
            Cloud answers: <Text style={{ color: colors.primary }}>{labelFor(cloudAnswersMode)}</Text>
          </Text>
        </Card>
      </View>

      {/* In-depth reports — premium feature, unlocked by credits or Premium */}
      <View>
        <SectionLabel>In-depth reports</SectionLabel>
        <Pressable onPress={() => navigation.navigate('Reports')}>
          <Card>
            <Text style={type.h3}>📄 Generate an in-depth report</Text>
            <Text style={[type.small, { marginTop: 2 }]}>
              A richer, PDF-style read via cloud AI.{' '}
              {tier === 'premium'
                ? 'Premium — generate freely, no spend.'
                : `Costs ${creditRules.reportCost} ✨ to unlock, or go Premium.`}
            </Text>
            {/* Premium hides the price entirely. For everyone else the store-style
                bar shows the balance against the single report cost — price and
                balance are never conflated. */}
            {tier !== 'premium' ? (
              <View style={{ marginTop: spacing.md }}>
                <SparkProgress amount={credits} target={creditRules.reportCost} />
              </View>
            ) : null}
          </Card>
        </Pressable>
      </View>

      {/* Insight feed */}
      <View>
        <SectionLabel>Your patterns</SectionLabel>
        {scopedInsights.length > 0 ? (
          scopedInsights.map((i) => <InsightCard key={i.id} insight={i} />)
        ) : (
          <Card>
            <Text style={type.bodyMuted}>
              No cross-realm patterns yet for your activated realms. Activate more realms or give it a few more days.
            </Text>
          </Card>
        )}
      </View>

      <ConsentSheet
        visible={consentVisible}
        current={cloudAnswersMode}
        onChoose={onConsentChoose}
        onClose={() => {
          setConsentVisible(false);
          pendingQuestion.current = null;
        }}
      />
    </Screen>
  );
}

function labelFor(m: string) {
  return m === 'off' ? 'Off' : m === 'always' ? 'Always allow' : 'Ask each time';
}

function rank(c: string) {
  return c === 'consistent' ? 3 : c === 'emerging' ? 2 : 1;
}

const styles = StyleSheet.create({
  scope: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.tile,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary + '33',
  },
  askRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  askInput: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    fontFamily: type.body.fontFamily,
    fontSize: 15,
    color: colors.ink,
  },
  send: { width: 48, borderRadius: radii.button, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  tierBadge: { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: colors.border, marginLeft: spacing.sm },
  tierText: { fontFamily: type.small.fontFamily, fontSize: 11.5, color: colors.inkMuted },
  resetCard: { backgroundColor: colors.surfaceMuted, borderRadius: radii.tile, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, marginTop: spacing.md },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
    maxWidth: '85%',
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: spacing.lg,
    marginTop: spacing.md,
    maxWidth: '92%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cite: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, flexWrap: 'wrap' },
});
