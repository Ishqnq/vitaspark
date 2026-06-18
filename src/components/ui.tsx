/** Small shared UI primitives used across screens. */
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  TextProps,
  View,
  ViewProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, shadow, spacing, type } from '../theme/theme';

export function Card({ style, children, ...rest }: ViewProps) {
  return (
    <View style={[styles.card, style]} {...rest}>
      {children}
    </View>
  );
}

export function SectionLabel({ children, style }: { children: React.ReactNode; style?: any }) {
  return <Text style={[type.label, { marginBottom: spacing.sm }, style]}>{children}</Text>;
}

export function Txt({ variant = 'body', style, children, ...rest }: TextProps & { variant?: keyof typeof type }) {
  return (
    <Text style={[type[variant], style]} {...rest}>
      {children}
    </Text>
  );
}

/** "On-device 🔒" badge — privacy is the headline, not fine print (§3.3). */
export function OnDeviceBadge({ compact }: { compact?: boolean }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{compact ? '🔒 On-device' : 'On-device 🔒'}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  style,
  gradient = true,
}: {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: any;
  gradient?: boolean;
}) {
  const content = loading ? (
    <ActivityIndicator color={colors.onAccent} />
  ) : (
    <Text style={styles.primaryLabel}>{label}</Text>
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryBtn,
        { opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      {gradient ? (
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryFill}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.primaryFill, { backgroundColor: colors.primary }]}>{content}</View>
      )}
    </Pressable>
  );
}

export function GhostButton({
  label,
  onPress,
  style,
  tone = 'default',
}: {
  label: string;
  onPress?: () => void;
  style?: any;
  tone?: 'default' | 'danger';
}) {
  const color = tone === 'danger' ? colors.aqiUnhealthy : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghostBtn,
        { borderColor: pressed ? color : colors.border, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      <Text style={[styles.ghostLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Pill({
  label,
  active,
  onPress,
  ...rest
}: { label: string; active?: boolean } & PressableProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        active && { backgroundColor: colors.primary, borderColor: colors.primary },
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
      {...rest}
    >
      <Text style={[styles.pillText, active && { color: colors.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, emoji }: { label: string; emoji?: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>
        {emoji ? `${emoji} ` : ''}
        {label}
      </Text>
    </View>
  );
}

export function Divider({ style }: { style?: any }) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    // On dark, shadows are nearly invisible — a hairline border guarantees the
    // card reads as a distinct surface above the canvas.
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  badge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  badgeText: { fontFamily: type.small.fontFamily, fontSize: 12, color: colors.primary },
  primaryBtn: { borderRadius: radii.button, overflow: 'hidden' },
  primaryFill: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryLabel: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.onAccent },
  ghostBtn: {
    minHeight: 52,
    borderRadius: radii.button,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  ghostLabel: { fontFamily: type.h3.fontFamily, fontSize: 16 },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillText: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.ink },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.inkMuted },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
});
