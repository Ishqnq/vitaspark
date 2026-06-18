/**
 * Emotional realm detail (§7.8).
 *  one-tap mood check-in (😞/😐/🙂 — NOT a score) · private journaling
 *  (on-device badge) · mood trend · quiet "how this connects".
 * Includes the "Reflection & Meaning" module (Spiritual folded into Emotional, §2).
 *
 * PART 3: mood check-ins and journal entries are REAL and PERSIST on-device
 * (via `localStore`, never synced). Journal supports create / edit / delete and a
 * history list; mood check-ins record with timestamps and drive a real trend.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Card, OnDeviceBadge, SectionLabel } from '../../components/ui';
import { HowThisConnects } from '../../components/domain';
import { Sparkline } from '../../components/charts';
import { JournalEditor } from '../../components/JournalEditor';
import { useAppState } from '../../state/AppStateContext';
import { useJournal, useMoodHistory } from '../../hooks/useLocalStore';
import { JournalEntry, MoodValue } from '../../services/localStore';
import { confirmAction } from '../../utils/confirm';
import { dayKey } from '../../data/time';
import { emotional, creditRules } from '../../data/mockData';

const MOOD_OPTIONS: { key: MoodValue; emoji: string; label: string }[] = [
  { key: 'low', emoji: '😞', label: 'Low' },
  { key: 'okay', emoji: '😐', label: 'Okay' },
  { key: 'good', emoji: '🙂', label: 'Good' },
];

const MOOD_SCORE: Record<MoodValue, number> = { low: 0, okay: 1, good: 2 };

function fmtWhen(ms: number): string {
  const d = new Date(ms);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (sameDay(d, today)) return `Today, ${time}`;
  if (sameDay(d, yesterday)) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`;
}

function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

export default function EmotionalDetail() {
  const { hasEarned, logShowUp } = useAppState();
  const { entries: journal, add: addJournal, update: updateJournal, remove: removeJournal } = useJournal();
  const { entries: moods, add: addMood } = useMoodHistory();

  const [mood, setMood] = useState<MoodValue | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);

  const moodEarned = hasEarned(`${dayKey()}:mood`);
  const journalEarned = hasEarned(`${dayKey()}:journal`);

  // Real mood trend: last 7 check-ins in chronological order (fallback to the
  // seed series only before the user has logged anything).
  const moodSeries = useMemo(() => {
    if (moods.length === 0) return emotional.moodSeries.map((m) => m + 1);
    return moods
      .slice(0, 7)
      .reverse()
      .map((m) => MOOD_SCORE[m.mood]);
  }, [moods]);

  const onPickMood = (m: MoodValue) => {
    setMood(m);
    addMood(m); // persists on-device with a timestamp
    logShowUp('mood'); // showing up always earns (idempotent per day)
  };

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (e: JournalEntry) => {
    setEditing(e);
    setEditorOpen(true);
  };
  const onSaveEntry = (text: string) => {
    if (editing) {
      updateJournal(editing.id, text);
    } else {
      addJournal(text);
      logShowUp('journal'); // first save of the day earns (idempotent)
    }
    setEditorOpen(false);
    setEditing(null);
  };
  const onDelete = (e: JournalEntry) => {
    confirmAction({
      title: 'Delete this entry?',
      message: 'This permanently removes it from this device.',
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => removeJournal(e.id),
    });
  };

  return (
    <>
      <Text style={type.bodyMuted}>{emotional.statusLine}</Text>

      {/* One-tap check-in — persists on-device with a timestamp */}
      <Card>
        <Text style={type.h3}>How are you, right now?</Text>
        <Text style={[type.small, { marginTop: 2 }]}>A feeling, not a figure. There’s no right answer.</Text>
        <View style={styles.moodRow}>
          {MOOD_OPTIONS.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => onPickMood(m.key)}
              style={({ pressed }) => [
                styles.moodBtn,
                mood === m.key && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={{ fontSize: 32 }}>{m.emoji}</Text>
              <Text style={[type.small, mood === m.key && { color: colors.primary }]}>{m.label}</Text>
            </Pressable>
          ))}
        </View>
        {mood ? (
          <Text style={[type.small, { marginTop: spacing.md, color: colors.emerald }]}>
            Saved on-device 🔒{moodEarned ? `  ·  ＋${creditRules.showUp.mood} ✨` : ''}
          </Text>
        ) : null}
        <Text style={[type.small, { marginTop: 4 }]}>
          {moods.length > 0 ? `Last check-in: ${fmtWhen(moods[0].createdAt)}` : `Last check-in: ${emotional.lastCheckIn}`}
        </Text>
      </Card>

      {/* Mood trend — real, from your own check-ins */}
      <Card>
        <SectionLabel>{moods.length > 0 ? 'Your mood trend' : 'Mood this week'}</SectionLabel>
        <Sparkline data={moodSeries} color={colors.calories} width={280} height={64} />
        <Text style={[type.small, { marginTop: spacing.sm }]}>
          {moods.length > 0
            ? `${moods.length} check-in${moods.length === 1 ? '' : 's'} logged on this device`
            : 'Check in above to start your own trend.'}
        </Text>
      </Card>

      {/* Private journaling — real create / edit / delete, on-device only */}
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm }}>
          <SectionLabel>Reflection &amp; meaning</SectionLabel>
          <OnDeviceBadge compact />
        </View>
        <Pressable style={styles.newEntry} onPress={openNew}>
          <Text style={[type.h3, { color: colors.primary }]}>＋ New journal entry</Text>
          <Text style={[type.small, { marginTop: 2 }]}>
            Private to you. Stored only on this device.
            {journalEarned ? `  ·  ＋${creditRules.showUp.journal} ✨ earned today` : ''}
          </Text>
        </Pressable>

        {journal.length === 0 ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={type.bodyMuted}>No entries yet — your first reflection is private to this device.</Text>
          </Card>
        ) : (
          journal.map((e) => (
            <Card key={e.id} style={{ marginTop: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={type.label}>{fmtWhen(e.createdAt)}</Text>
                <Text style={type.small}>{wordCount(e.text)} words</Text>
              </View>
              <Text style={[type.body, { marginTop: 6 }]} numberOfLines={4}>
                {e.text}
              </Text>
              <View style={styles.entryActions}>
                <Pressable onPress={() => openEdit(e)} hitSlop={8}>
                  <Text style={[type.small, { color: colors.primary }]}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => onDelete(e)} hitSlop={8}>
                  <Text style={[type.small, { color: colors.inkMuted }]}>Delete</Text>
                </Pressable>
              </View>
            </Card>
          ))
        )}
      </View>

      <HowThisConnects text={emotional.howThisConnects} />

      <JournalEditor
        visible={editorOpen}
        editing={!!editing}
        initialText={editing?.text ?? ''}
        onSave={onSaveEntry}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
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
  newEntry: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  entryActions: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
