/**
 * Per-report cloud consent (§ Prompt A.3) — the privacy-critical piece.
 *
 * In-depth reports conceptually use a CLOUD AI, so consent is explicit and
 * per-report:
 *   - ReportDisclosure: a one-time disclosure (disclosure ≠ standing consent).
 *   - ReportConsentSheet: shown on EVERY generation (unless the user has chosen
 *     "Always allow"). Lists the SPECIFIC derived metrics that would be sent,
 *     reassures "🔒 Not retained", and carries a user-controlled "Always allow
 *     (don't ask each time)" toggle so blanket consent is opted into knowingly.
 *
 * The actual cloud call is STUBBED by the caller.
 */
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing, type } from '../theme/theme';

/** One-time disclosure shown before the very first report (or premium signup). */
export function ReportDisclosure({
  visible,
  onAccept,
  onClose,
}: {
  visible: boolean;
  onAccept: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.grabber} />
        <Text style={{ fontSize: 26, marginBottom: spacing.sm }}>☁️🔒</Text>
        <Text style={type.h2}>How in-depth reports work</Text>
        <Text style={[type.bodyMuted, { marginTop: 6 }]}>
          Your day-to-day insights run on-device. An in-depth report is different: it uses a cloud AI to write a
          richer, PDF-style summary.
        </Text>

        <View style={styles.points}>
          {[
            ['📤', 'Only minimized, derived metrics are sent — never your journal text or raw data.'],
            ['🔒', 'The cloud AI is not retained: nothing is stored after your report is generated.'],
            ['✅', 'You approve each report. This disclosure isn’t standing consent.'],
          ].map(([icon, text]) => (
            <View key={text} style={styles.point}>
              <Text style={styles.pointIcon}>{icon}</Text>
              <Text style={[type.body, { flex: 1 }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={onAccept} style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}>
          <Text style={styles.ctaText}>Got it — continue</Text>
        </Pressable>
        <Pressable onPress={onClose} style={styles.dismiss}>
          <Text style={[type.h3, { color: colors.inkMuted }]}>Not now</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/** Lightweight per-generation consent sheet with the "Always allow" toggle. */
export function ReportConsentSheet({
  visible,
  metrics,
  onGenerate,
  onClose,
}: {
  visible: boolean;
  /** The specific derived metrics that would be sent (scoped by active realms). */
  metrics: string[];
  /** alwaysAllow === true means the user opted into blanket consent here. */
  onGenerate: (alwaysAllow: boolean) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [always, setAlways] = useState(false);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.grabber} />
        <Text style={{ fontSize: 22, marginBottom: spacing.sm }}>☁️</Text>
        <Text style={type.h2}>Generate this report?</Text>
        <Text style={[type.bodyMuted, { marginTop: 6 }]}>
          It will send these derived metrics to the cloud AI:
        </Text>

        <View style={styles.metrics}>
          {metrics.length ? (
            metrics.map((m) => (
              <View key={m} style={styles.metricRow}>
                <Text style={styles.metricDot}>•</Text>
                <Text style={[type.body, { flex: 1 }]}>{m}</Text>
              </View>
            ))
          ) : (
            <Text style={type.bodyMuted}>Activate a realm to include its metrics.</Text>
          )}
        </View>

        <Text style={[type.small, { color: colors.emerald, marginTop: spacing.sm }]}>
          🔒 Minimized before sending · not retained after generating.
        </Text>

        <Pressable onPress={() => setAlways((v) => !v)} style={styles.alwaysRow}>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>Always allow</Text>
            <Text style={[type.small, { marginTop: 2 }]}>Don’t ask each time. You can change this in the Privacy Center.</Text>
          </View>
          <Switch value={always} onValueChange={setAlways} trackColor={{ true: colors.primary, false: colors.border }} />
        </Pressable>

        <Pressable
          onPress={() => onGenerate(always)}
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.ctaText}>Generate report 🔒</Text>
        </Pressable>
        <Pressable onPress={onClose} style={styles.dismiss}>
          <Text style={[type.h3, { color: colors.inkMuted }]}>Cancel</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  points: { marginTop: spacing.lg, gap: spacing.md },
  point: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  pointIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  metrics: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.tile,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 8,
  },
  metricRow: { flexDirection: 'row', gap: spacing.sm },
  metricDot: { color: colors.primary, fontSize: 16, lineHeight: 22 },
  alwaysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  cta: {
    marginTop: spacing.lg,
    minHeight: 52,
    borderRadius: radii.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.onAccent },
  dismiss: { alignItems: 'center', paddingVertical: spacing.md, marginTop: spacing.xs },
});
