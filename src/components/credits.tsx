/**
 * Credits UI primitives (§ Prompt A.1 + PART 4 polish).
 *
 * Credits are a spendable CURRENCY (✨ sparks), NOT a wellbeing score. These
 * pieces deliberately read as a balance / wallet — a pill with a count, a coin,
 * a "saving up toward a reward" store bar — never a 0–100 dial or progress ring
 * that could be mistaken for "how well you're doing".
 *
 * PART 4 adds gentle, brief motion: the balance counts up + softly pulses when it
 * grows, the streak flame breathes slowly, and an earned row's check pops in.
 * Nothing frantic; undone/quiet states never animate, never shame.
 */
import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, glow, radii, spacing, type } from '../theme/theme';
import { AnimatedNumber } from './celebrate';

/** Compact balance pill (✨ N). Currency, not a score. Counts up + pulses on earn. */
export function SparkBalance({
  amount,
  onPress,
  size = 'md',
}: {
  amount: number;
  onPress?: () => void;
  size?: 'sm' | 'md';
}) {
  const small = size === 'sm';
  const pulse = useSharedValue(0);
  const prev = useRef(amount);

  useEffect(() => {
    if (amount > prev.current) {
      // brief, calm pulse + shimmer when sparks are earned
      pulse.value = withSequence(withTiming(1, { duration: 220 }), withTiming(0, { duration: 320 }));
    }
    prev.current = amount;
  }, [amount, pulse]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pulse.value * 0.08 }] }));
  const shimmerStyle = useAnimatedStyle(() => ({ opacity: pulse.value * 0.55 }));

  const body = (
    <Animated.View style={[styles.pill, small && styles.pillSm, pillStyle]}>
      <Animated.View pointerEvents="none" style={[styles.shimmer, shimmerStyle]} />
      <Text style={small ? styles.sparkSm : styles.spark}>✨</Text>
      <AnimatedNumber value={amount} style={small ? styles.amountSm : styles.amount} />
      {!small ? <Text style={styles.unit}>sparks</Text> : null}
    </Animated.View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.8 }]}>
      {body}
    </Pressable>
  );
}

/** Streak badge — 🔥 N. Grace days are applied silently, so this never shames.
 *  The flame breathes slowly (a soft pulse), never blinks urgently. */
export function StreakBadge({ count }: { count: number }) {
  const breathe = useSharedValue(0);
  useEffect(() => {
    breathe.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(breathe);
  }, [breathe]);
  const flameStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breathe.value * 0.12 }], opacity: 0.85 + breathe.value * 0.15 }));
  return (
    <View style={styles.streak}>
      <Animated.Text style={[{ fontSize: 14 }, flameStyle]}>🔥</Animated.Text>
      <Text style={styles.streakText}>
        {count} day{count === 1 ? '' : 's'}
      </Text>
    </View>
  );
}

/**
 * "Saving up" bar toward a reward unlock — a STORE progress bar (loyalty-points
 * style), explicitly labeled as progress toward a purchase, never a wellbeing
 * score. Neutral primary color only.
 */
export function SparkProgress({ amount, target }: { amount: number; target: number }) {
  const pct = Math.min(amount / target, 1);
  const reached = amount >= target;
  const w = useSharedValue(pct);
  useEffect(() => {
    w.value = withTiming(pct, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [pct, w]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={[type.small, { marginTop: 6 }]}>
        {reached
          ? `Saved up — ${amount} ✨ ready to spend`
          : `Saving up: ${amount} / ${target} ✨ to unlock an in-depth report`}
      </Text>
    </View>
  );
}

/**
 * A single earn opportunity row. Showing-up actions and met goals both render
 * here. Unmet goals render in a quiet "not yet" state — never "you failed".
 * When earned, the check pops in (a satisfying completion, never pushy).
 */
export function EarnRow({
  emoji,
  label,
  sub,
  amount,
  state,
  onClaim,
}: {
  emoji: string;
  label: string;
  sub?: string;
  amount: number;
  /** 'claimable' shows a +N button; 'earned' shows a check; 'quiet' = not met, no shame. */
  state: 'claimable' | 'earned' | 'quiet';
  onClaim?: () => void;
}) {
  const pop = useSharedValue(state === 'earned' ? 1 : 0);
  const wasEarned = useRef(state === 'earned');
  useEffect(() => {
    if (state === 'earned' && !wasEarned.current) {
      pop.value = 0;
      pop.value = withSequence(withTiming(1.25, { duration: 220, easing: Easing.out(Easing.back(2)) }), withTiming(1, { duration: 160 }));
    }
    wasEarned.current = state === 'earned';
  }, [state, pop]);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View style={styles.earnRow}>
      <Text style={styles.earnEmoji}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={type.body}>{label}</Text>
        {sub ? <Text style={type.small}>{sub}</Text> : null}
      </View>
      {state === 'earned' ? (
        <View style={styles.earned}>
          <Text style={styles.earnedText}>＋{amount} ✨</Text>
          <Animated.Text style={[styles.earnedCheck, checkStyle]}>✓</Animated.Text>
        </View>
      ) : state === 'claimable' ? (
        <Pressable onPress={onClaim} style={({ pressed }) => [styles.claimBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}>
          <Text style={styles.claimText}>＋{amount} ✨</Text>
        </Pressable>
      ) : (
        <Text style={styles.quiet}>Not yet</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.primary + '40', // neon-tinted edge (doubles as Android glow fallback)
    overflow: 'hidden',
    ...glow(colors.neonCyan, 10, 0.3),
  },
  pillSm: { paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  shimmer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.emeraldSoft },
  spark: { fontSize: 15 },
  sparkSm: { fontSize: 13 },
  amount: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.primaryDeep },
  amountSm: { fontFamily: type.h3.fontFamily, fontSize: 13.5, color: colors.primaryDeep },
  unit: { fontFamily: type.small.fontFamily, fontSize: 12, color: colors.primary },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  streakText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.ink },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceMuted, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 5 },
  earnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  earnEmoji: { fontSize: 20, width: 26, textAlign: 'center' },
  claimBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimText: { fontFamily: type.h3.fontFamily, fontSize: 13.5, color: colors.onAccent },
  earned: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  earnedText: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.emerald },
  earnedCheck: { color: colors.emerald, fontSize: 15, fontFamily: type.h3.fontFamily },
  quiet: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.inkFaint },
});
