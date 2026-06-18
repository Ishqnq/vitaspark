/**
 * Reusable permission card with clear, kind feedback (§ Prompt PART 2).
 *
 * Three honest states — never a dormant button, never a guilt-trip:
 *   - 'unset'   → value-first rationale + [Not now] [Allow]
 *   - 'granted' → a visible success / "Connected" confirmation (green check)
 *   - 'denied'  → a brief, kind note on what stays quieter, with a calm way to
 *                 reconsider ("Allow instead"). No shame, no pressure.
 *
 * This is the FEEDBACK UI the onboarding permission prompts use now, and that the
 * real Health Connect permission result wires into in Part 5 (granted vs denied
 * comes from getGrantedPermissions there; the card states are identical).
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '../theme/theme';

export type PermStatus = 'unset' | 'granted' | 'denied';

export function PermissionCard({
  icon,
  title,
  subtitle,
  why,
  accent = colors.primary,
  status,
  onAllow,
  onDeny,
  grantedBody,
  deniedBody,
  allowLabel = 'Allow',
  denyLabel = 'Not now',
  pending,
}: {
  icon: string;
  title: string;
  /** Small accent line under the title, e.g. "for Physical". */
  subtitle?: string;
  why: string;
  accent?: string;
  status: PermStatus;
  onAllow: () => void;
  onDeny: () => void;
  /** Copy for the success state. Defaults to a generic "connected" line. */
  grantedBody?: string;
  /** Copy for the declined state. Defaults to a kind, no-pressure line. */
  deniedBody?: string;
  allowLabel?: string;
  denyLabel?: string;
  /** While a real grant is being confirmed (Part 5) — shows "Connecting…". */
  pending?: boolean;
}) {
  // ── Granted: a clear success confirmation ──
  if (status === 'granted') {
    return (
      <View style={[styles.card, styles.cardGranted]}>
        <View style={styles.headRow}>
          <View style={[styles.iconWrap, { backgroundColor: colors.emerald + '1A' }]}>
            <Text style={styles.check}>✓</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>{title}</Text>
            <Text style={[type.small, { color: colors.emerald, marginTop: 2 }]}>Connected 🔒</Text>
          </View>
        </View>
        <Text style={[type.bodyMuted, { marginTop: spacing.md }]}>
          {grantedBody ?? `Great — ${title} is connected. It’s read on-device; nothing is uploaded.`}
        </Text>
      </View>
    );
  }

  // ── Denied: brief, kind, reversible — never guilt ──
  if (status === 'denied') {
    return (
      <View style={[styles.card, styles.cardDenied]}>
        <View style={styles.headRow}>
          <View style={[styles.iconWrap, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={{ fontSize: 18 }}>🌙</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>Skipped — no pressure</Text>
            {subtitle ? <Text style={[type.small, { marginTop: 2 }]}>{subtitle}</Text> : null}
          </View>
        </View>
        <Text style={[type.bodyMuted, { marginTop: spacing.md }]}>
          {deniedBody ??
            `Without this, ${title} just stays quieter — no pressure. You can turn it on anytime in Settings.`}
        </Text>
        <Pressable onPress={onAllow} style={({ pressed }) => [styles.reconsider, pressed && { opacity: 0.85 }]}>
          <Text style={[styles.reconsiderText, { color: accent }]}>Allow instead</Text>
        </Pressable>
      </View>
    );
  }

  // ── Unset: value-first ask ──
  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={[styles.iconWrap, { backgroundColor: accent + '1A' }]}>
          <Text style={{ fontSize: 20 }}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={type.h3}>{title}</Text>
          {subtitle ? <Text style={[type.small, { color: accent, marginTop: 2 }]}>{subtitle}</Text> : null}
        </View>
      </View>
      <Text style={[type.bodyMuted, { marginTop: spacing.md }]}>{why}</Text>
      <View style={styles.btnRow}>
        <Pressable
          onPress={onDeny}
          disabled={pending}
          style={({ pressed }) => [styles.ghost, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.ghostText}>{denyLabel}</Text>
        </Pressable>
        <Pressable
          onPress={onAllow}
          disabled={pending}
          style={({ pressed }) => [styles.allow, { backgroundColor: accent }, (pressed || pending) && { opacity: 0.85 }]}
        >
          <Text style={styles.allowText}>{pending ? 'Connecting…' : allowLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardGranted: { borderColor: colors.emerald + '55', backgroundColor: colors.emeraldSoft },
  cardDenied: { borderColor: colors.border, backgroundColor: colors.surfaceMuted },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  check: { fontSize: 22, color: colors.emerald, fontFamily: type.h2.fontFamily },
  btnRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  ghost: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.inkMuted },
  allow: { flex: 1, minHeight: 48, borderRadius: radii.button, alignItems: 'center', justifyContent: 'center' },
  allowText: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.onAccent },
  reconsider: { alignSelf: 'flex-start', marginTop: spacing.md, paddingVertical: 4 },
  reconsiderText: { fontFamily: type.h3.fontFamily, fontSize: 14 },
});
