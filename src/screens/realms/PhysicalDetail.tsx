/**
 * Physical realm detail (§7.7). REAL data via Health Connect (§ Prompt PART 2).
 *  insight teaser → stats hero (Steps, Heart rate, Active calories, Sleep — today)
 *  → goal ring against the USER'S OWN step goal → "what you've connected"
 *  → "how this connects" → manual activity tracker + Strava (display-only).
 *
 * Honest states: if Health Connect isn't installed, needs an update, hasn't been
 * granted, or no source is feeding it, we show a "connect a data source" state —
 * never fake zeros. NO score; the ring is the user's own goal only. The numbers
 * are a recent SNAPSHOT ("today"), refreshed on app foreground — not a counter.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Card, Chip, PrimaryButton, SectionLabel } from '../../components/ui';
import { HowThisConnects, StatTile } from '../../components/domain';
import { PermissionCard } from '../../components/PermissionCard';
import { GoalRing } from '../../components/charts';
import { useHealthConnect, HealthStatus } from '../../hooks/useHealthConnect';
import { useActivitySessions } from '../../hooks/useLocalStore';
import { physical } from '../../data/mockData';

function InsightTeaser({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.teaser}>
      <Text style={{ fontSize: 16 }}>✦</Text>
      <Text style={[type.small, { color: colors.onAccent, flex: 1 }]} numberOfLines={2}>
        Nights under 6.5h sleep often come before a lower-energy afternoon.
      </Text>
      <Text style={[type.small, { color: colors.onAccent }]}>→</Text>
    </Pressable>
  );
}

/** Honest connect/empty state — never fake zeros (§ Prompt PART 2). */
function HealthConnectState({
  status,
  requesting,
  onConnect,
  onOpen,
}: {
  status: HealthStatus;
  requesting?: boolean;
  onConnect: () => void;
  onOpen: () => void;
}) {
  // Local "declined" UI — pressing Not now reveals a kind, reversible note rather
  // than silently doing nothing. (Part 5 also flips this from the real grant result.)
  const [declined, setDeclined] = useState(false);

  if (status === 'loading') {
    return (
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={type.bodyMuted}>Checking Health Connect…</Text>
        </View>
      </Card>
    );
  }

  // Permission ask — give clear feedback on BOTH choices (§ Prompt PART 2).
  if (status === 'needs-permission') {
    return (
      <PermissionCard
        icon="🔒"
        title="Connect your health data"
        subtitle="for Physical"
        why="Grant read access to Steps, Heart rate, Sleep and Active calories. It’s read on-device — nothing is uploaded."
        status={declined ? 'denied' : 'unset'}
        pending={requesting}
        allowLabel="Connect Health Connect"
        onAllow={() => {
          setDeclined(false);
          onConnect();
        }}
        onDeny={() => setDeclined(true)}
        deniedBody="Without this, the Physical realm just stays quieter — no steps, sleep or heart-rate numbers. No pressure; you can connect anytime here or in Settings."
      />
    );
  }

  const copy: Record<string, { emoji: string; title: string; body: string; cta?: string; action?: () => void }> = {
    unavailable: {
      emoji: '🩺',
      title: 'Health Connect isn’t set up',
      body: 'Your Physical data comes from Android’s Health Connect. Install or set it up, then connect a source like Fitbit, Samsung Health or Google Fit.',
      cta: 'Open Health Connect',
      action: onOpen,
    },
    'update-required': {
      emoji: '⬆️',
      title: 'Health Connect needs an update',
      body: 'Update Health Connect to read your steps, sleep and heart rate.',
      cta: 'Open Health Connect',
      action: onOpen,
    },
    'needs-permission': {
      emoji: '🔒',
      title: 'Connect your health data',
      body: 'Grant read access to Steps, Heart rate, Sleep and Active calories. It’s read on-device — nothing is uploaded.',
      cta: 'Connect Health Connect',
      action: onConnect,
    },
    'no-data': {
      emoji: '🔌',
      title: 'No data yet',
      body: 'Access is granted, but no app is feeding Health Connect. Connect a source (Fitbit, Samsung Health, Google Fit…) and your numbers will show here.',
      cta: 'Open Health Connect',
      action: onOpen,
    },
  };
  const c = copy[status];
  if (!c) return null;
  return (
    <Card>
      <Text style={{ fontSize: 26 }}>{c.emoji}</Text>
      <Text style={[type.h3, { marginTop: spacing.sm }]}>{c.title}</Text>
      <Text style={[type.bodyMuted, { marginTop: 4 }]}>{c.body}</Text>
      {c.cta ? (
        <View style={{ marginTop: spacing.lg }}>
          <PrimaryButton label={c.cta} onPress={c.action} />
        </View>
      ) : null}
    </Card>
  );
}

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function fmtSessionWhen(ms: number): string {
  const d = new Date(ms);
  const today = new Date();
  const sameDay = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return sameDay ? `Today, ${time}` : `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`;
}

function ActivityTracker() {
  const [state, setState] = useState<'idle' | 'running' | 'paused'>('idle');
  const [seconds, setSeconds] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAt = useRef<number | null>(null);
  const { sessions, add: addSession } = useActivitySessions();

  useEffect(() => {
    if (state === 'running') {
      timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else if (timer.current) {
      clearInterval(timer.current);
    }
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [state]);

  const start = () => {
    if (state === 'idle') startedAt.current = Date.now();
    setState('running');
  };

  const stop = () => {
    // Persist a logged session on-device (never synced). Discard empty taps.
    if (seconds > 0) {
      addSession({ startedAt: startedAt.current ?? Date.now() - seconds * 1000, endedAt: Date.now(), durationSec: seconds });
    }
    startedAt.current = null;
    setState('idle');
    setSeconds(0);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <Card>
      <SectionLabel>Manual activity</SectionLabel>
      <Text style={[type.statBig, { textAlign: 'center', marginVertical: spacing.md }]}>
        {mm}:{ss}
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        {state === 'idle' || state === 'paused' ? (
          <Pressable onPress={start} style={[styles.trackBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.trackBtnText}>{state === 'paused' ? 'Resume' : 'Start session'}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => setState('paused')} style={[styles.trackBtn, { backgroundColor: colors.calories }]}>
            <Text style={styles.trackBtnText}>Pause</Text>
          </Pressable>
        )}
        {state !== 'idle' ? (
          <Pressable onPress={stop} style={[styles.trackBtn, styles.stopBtn]}>
            <Text style={[styles.trackBtnText, { color: colors.ink }]}>Stop &amp; save</Text>
          </Pressable>
        ) : null}
      </View>

      {sessions.length > 0 ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={[type.label, { marginBottom: spacing.sm }]}>Logged sessions</Text>
          {sessions.slice(0, 4).map((s, i) => (
            <View key={s.id} style={[styles.sessionRow, i > 0 && styles.sessionBorder]}>
              <Text style={type.body}>{fmtDuration(s.durationSec)}</Text>
              <Text style={type.small}>{fmtSessionWhen(s.startedAt)}</Text>
            </View>
          ))}
          <Text style={[type.small, { marginTop: spacing.sm }]}>Saved on this device 🔒</Text>
        </View>
      ) : null}
    </Card>
  );
}

const fmt = (v: number | null | undefined, suffix = '') => (v == null ? '—' : `${v.toLocaleString()}${suffix}`);

export default function PhysicalDetail() {
  const navigation = useNavigation<any>();
  const { goals } = physical;
  const { status, data, requestAccess, openHealthConnect } = useHealthConnect();
  const [requesting, setRequesting] = useState(false);
  const hasReal = status === 'ready' || status === 'no-data';

  const handleConnect = async () => {
    setRequesting(true);
    try {
      await requestAccess();
    } finally {
      setRequesting(false);
    }
  };

  // Goal ring: the user's OWN step goal only — never a score. Only when we have a
  // real step count; otherwise the honest empty state shows instead.
  const stepProgress = data?.steps != null ? data.steps / goals.steps : 0;

  return (
    <>
      <InsightTeaser onPress={() => navigation.navigate('Drawer', { screen: 'Tabs', params: { screen: 'Insights' } })} />

      <Text style={[type.bodyMuted]}>{physical.statusLine}</Text>

      {!hasReal ? (
        <HealthConnectState status={status} requesting={requesting} onConnect={handleConnect} onOpen={openHealthConnect} />
      ) : (
        <>
          {/* Stats hero — REAL today values (no fake zeros; null shows as —) */}
          <View style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatTile label="Steps" value={fmt(data?.steps)} accent={colors.steps} />
              <StatTile label="Heart rate" value={fmt(data?.heartRate)} unit="bpm" accent={colors.heart} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatTile label="Active cal" value={fmt(data?.activeCalories)} unit="kcal" accent={colors.calories} />
              <StatTile label="Sleep" value={fmt(data?.sleepHours)} unit="h" accent={colors.sleep} />
            </View>
          </View>
          <Text style={[type.small, { marginTop: -spacing.xs }]}>
            Today’s snapshot from Health Connect 🔒 · refreshes when you reopen the app
          </Text>

          {/* Goal ring — against the user's OWN goal only, never a score */}
          {data?.steps != null ? (
            <Card>
              <SectionLabel>Your step goal</SectionLabel>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl }}>
                <GoalRing progress={stepProgress} color={colors.steps} size={108} stroke={11}>
                  <Text style={type.h2}>{Math.round(stepProgress * 100)}%</Text>
                </GoalRing>
                <View style={{ flex: 1 }}>
                  <Text style={type.body}>
                    {data.steps.toLocaleString()} of {goals.steps.toLocaleString()} steps
                  </Text>
                  <Text style={[type.small, { marginTop: 4 }]}>
                    Measured against the goal you set — not a grade, just your own line.
                  </Text>
                </View>
              </View>
            </Card>
          ) : null}
        </>
      )}

      {/* What you've connected */}
      <View>
        <SectionLabel>What you’ve connected</SectionLabel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label="Health Connect" emoji="🔗" />
          <Chip label="Strava" emoji="🔗" />
        </View>
      </View>

      <HowThisConnects text={physical.howThisConnects} />

      <ActivityTracker />

      {/* Strava — display only; excluded from any insight/ML logic */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <SectionLabel>Strava</SectionLabel>
          <Text style={[type.small, { color: colors.inkFaint }]}>Display only</Text>
        </View>
        <Text style={type.h3}>{physical.strava.lastActivity}</Text>
        <Text style={[type.small, { marginTop: 2 }]}>
          {physical.strava.pace} · {physical.strava.when}
        </Text>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  teaser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radii.tile,
    padding: spacing.lg,
  },
  trackBtn: { flex: 1, minHeight: 50, borderRadius: radii.button, alignItems: 'center', justifyContent: 'center' },
  stopBtn: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  trackBtnText: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.onAccent },
  sessionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  sessionBorder: { borderTopWidth: 1, borderTopColor: colors.border },
});
