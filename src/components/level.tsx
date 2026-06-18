/**
 * Engagement LEVEL UI (§ Prompt new element).
 *
 * A calm, premium, lightly-gamified element. The Level reflects ENGAGEMENT ONLY
 * (days shown up / sparks earned over time) — same "currency, not a score"
 * principle as sparks. It MUST NEVER read as a wellbeing grade and is never
 * derived from health/mood/sleep/screen-time (the value comes pre-derived from
 * the entitlements boundary via `useAppState().level`).
 *
 * Neon discipline: the level number, the XP bar fill (cyan→magenta) and a soft
 * glow are the focal "pops". Everything else stays calm dark surface. The glow
 * degrades gracefully on Android (colored shadows are unreliable there) by also
 * carrying a low-opacity accent border, so the element still reads as "lit".
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, gradients, glow, radii, spacing, type } from '../theme/theme';
import { EngagementLevel } from '../services/entitlements';

const AGradient = Animated.createAnimatedComponent(LinearGradient);

/** The cyan→magenta XP fill, animating to `progress` (0..1). */
function XpBar({ progress, height = 12 }: { progress: number; height?: number }) {
  const w = useSharedValue(progress);
  useEffect(() => {
    w.value = withTiming(progress, { duration: 600, easing: Easing.out(Easing.cubic) });
  }, [progress, w]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${Math.max(w.value, 0.02) * 100}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <AGradient
        colors={gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { borderRadius: height / 2 }, fillStyle]}
      />
    </View>
  );
}

/**
 * Compact Level badge for headers / rows: "Lv 3 · Consistent" with a slim glow.
 */
export function LevelBadge({ level, compact }: { level: EngagementLevel; compact?: boolean }) {
  return (
    <View style={[styles.badge, glow(colors.neonMagenta, 10, 0.35)]}>
      <Text style={styles.badgeLv}>Lv {level.level}</Text>
      {!compact ? <Text style={styles.badgeName}>{level.name}</Text> : null}
    </View>
  );
}

/**
 * Prominent Level card for the Sparks screen. Level number + name, an XP-style
 * progress bar toward the next level, and a soft glow + brief level-up pulse.
 */
export function LevelCard({ level }: { level: EngagementLevel }) {
  // Brief, calm level-up pulse when the level number increases (no frantic loop).
  const pulse = useSharedValue(0);
  const prev = useRef(level.level);
  useEffect(() => {
    if (level.level > prev.current) {
      pulse.value = withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 320 }));
    }
    prev.current = level.level;
  }, [level.level, pulse]);
  const ringStyle = useAnimatedStyle(() => ({ opacity: pulse.value * 0.6, transform: [{ scale: 1 + pulse.value * 0.04 }] }));

  return (
    <View style={[styles.card, glow(colors.neonCyan, 18, 0.4)]}>
      <Animated.View pointerEvents="none" style={[styles.pulseRing, ringStyle]} />
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={type.label}>Engagement level</Text>
          <View style={styles.lvRow}>
            <Text style={styles.lvNum}>{level.level}</Text>
            <Text style={styles.lvName}>{level.name}</Text>
          </View>
        </View>
        <View style={[styles.medal, glow(colors.neonMagenta, 12, 0.4)]}>
          <Text style={styles.medalNum}>Lv {level.level}</Text>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <XpBar progress={level.progress} />
        <Text style={[type.small, { marginTop: 8 }]}>
          {level.isMax
            ? `Top level — ${level.xp.toLocaleString()} XP from showing up`
            : `${level.xpToNext.toLocaleString()} XP to Level ${level.level + 1} · ${level.nextName}`}
        </Text>
      </View>

      <Text style={[type.small, { marginTop: spacing.sm, fontStyle: 'italic' }]}>
        Levels grow with showing up and sparks earned over time — never a wellbeing score.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.elevated,
    borderRadius: radii.card,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.primary + '40', // accent border = glow fallback on Android
    overflow: 'hidden',
  },
  pulseRing: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.neonCyan },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lvRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginTop: 2 },
  lvNum: { fontFamily: type.statBig.fontFamily, fontSize: 38, lineHeight: 42, color: colors.primary },
  lvName: { fontFamily: type.h2.fontFamily, fontSize: 19, color: colors.ink },
  medal: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.neonMagenta + '55',
  },
  medalNum: { fontFamily: type.h3.fontFamily, fontSize: 14, color: colors.primaryDeep },
  track: { backgroundColor: colors.surfaceMuted, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, width: '100%' },
  fill: { height: '100%' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.neonMagenta + '4D',
  },
  badgeLv: { fontFamily: type.h3.fontFamily, fontSize: 12.5, color: colors.primaryDeep },
  badgeName: { fontFamily: type.small.fontFamily, fontSize: 12, color: colors.inkMuted },
});
