/**
 * Gentle gamification motion (§ Prompt PART 4) — within the no-shame guardrails.
 *
 * Everything here is brief and calm: count-ups, a soft settling confetti, a quiet
 * glow, a soft pulse. NO frantic motion, no loss-framing, no countdowns, no
 * randomized "you could win". Reward feedback only celebrates positives.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, radii, spacing, type } from '../theme/theme';

/** Count a number up to `value` over ~600ms whenever it changes (no RNG). */
export function AnimatedNumber({
  value,
  style,
  format,
  duration = 600,
}: {
  value: number;
  style?: any;
  format?: (n: number) => string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const start = Date.now();
    const tick = () => {
      const t = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = to;
    };
  }, [value, duration]);

  return <Text style={style}>{format ? format(display) : display}</Text>;
}

/** A handful of soft pieces that drift up and fade once, then settle. Calm. */
export function SoftConfetti({ play, pieces = 10 }: { play: boolean; pieces?: number }) {
  // Deterministic layout (no randomness in the reward itself) — purely visual.
  const seeds = useRef(
    Array.from({ length: pieces }, (_, i) => ({
      left: 6 + (i * 88) / pieces + (i % 3) * 4,
      delay: (i % 5) * 40,
      color: [colors.primary, colors.emerald, colors.calories, colors.sleep][i % 4],
      size: 6 + (i % 3) * 2,
    }))
  ).current;
  return (
    <View pointerEvents="none" style={styles.confettiLayer}>
      {seeds.map((s, i) => (
        <ConfettiPiece key={i} play={play} {...s} />
      ))}
    </View>
  );
}

function ConfettiPiece({
  play,
  left,
  delay,
  color,
  size,
}: {
  play: boolean;
  left: number;
  delay: number;
  color: string;
  size: number;
}) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (play) {
      p.value = 0;
      p.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
    }
    return () => cancelAnimation(p);
  }, [play, delay, p]);
  const style = useAnimatedStyle(() => ({
    opacity: (1 - p.value) * 0.9,
    transform: [{ translateY: -70 * p.value }, { scale: 0.6 + 0.4 * (1 - p.value) }],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', bottom: 8, left: `${left}%`, width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
      ]}
    />
  );
}

/** A quiet expanding glow ring that fades — used behind a celebration moment. */
export function Glow({ play, color = colors.primary }: { play: boolean; color?: string }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (play) {
      p.value = 0;
      p.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) });
    }
    return () => cancelAnimation(p);
  }, [play, p]);
  const style = useAnimatedStyle(() => ({
    opacity: (1 - p.value) * 0.5,
    transform: [{ scale: 0.4 + p.value * 1.6 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', alignSelf: 'center', width: 120, height: 120, borderRadius: 60, backgroundColor: color }, style]}
    />
  );
}

/** Trigger a brief, auto-settling goal-hit burst (subtle glow + soft confetti). */
export function useBurst() {
  const [token, setToken] = useState(0);
  return { token, burst: () => setToken((t) => t + 1) };
}

/** Transient overlay for a "goal hit" moment — plays ~1.3s then settles. Calm. */
export function Burst({ token, color = colors.emerald }: { token: number; color?: string }) {
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (token > 0) {
      setPlay(false);
      const raf = requestAnimationFrame(() => setPlay(true));
      const t = setTimeout(() => setPlay(false), 1300);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    }
  }, [token]);
  if (!play) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.center}>
        <Glow play={play} color={color} />
      </View>
      <SoftConfetti play={play} pieces={12} />
    </View>
  );
}

/**
 * One-shot celebration overlay (milestones, daily bonus, spend ceremony). Brief,
 * settling, dismissible. Never a countdown, never comparative, never guilt.
 */
export function CelebrationModal({
  visible,
  emoji,
  title,
  blurb,
  accentColor = colors.primary,
  footer,
  ctaLabel = 'Lovely',
  onClose,
  confetti = true,
}: {
  visible: boolean;
  emoji: string;
  title: string;
  blurb: string;
  accentColor?: string;
  footer?: React.ReactNode;
  ctaLabel?: string;
  onClose: () => void;
  confetti?: boolean;
}) {
  const pop = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      pop.value = 0;
      pop.value = withSequence(
        withTiming(1.06, { duration: 240, easing: Easing.out(Easing.back(1.6)) }),
        withTiming(1, { duration: 180 })
      );
    }
  }, [visible, pop]);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: 0.9 + pop.value * 0.1 }], opacity: Math.min(pop.value * 2, 1) }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={styles.center} pointerEvents="box-none">
        <Glow play={visible} color={accentColor} />
        {confetti ? <SoftConfetti play={visible} /> : null}
        <Animated.View style={[styles.card, cardStyle]}>
          <Text style={{ fontSize: 44 }}>{emoji}</Text>
          <Text style={[type.h2, { marginTop: spacing.sm, textAlign: 'center' }]}>{title}</Text>
          <Text style={[type.bodyMuted, { marginTop: 6, textAlign: 'center' }]}>{blurb}</Text>
          {footer}
          <Pressable onPress={onClose} style={[styles.cta, { backgroundColor: accentColor }]}>
            <Text style={styles.ctaText}>{ctaLabel}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  confettiLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.scrim },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.elevated,
    borderRadius: radii.card,
    padding: spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cta: {
    marginTop: spacing.xl,
    minHeight: 48,
    alignSelf: 'stretch',
    borderRadius: radii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.onAccent },
});
