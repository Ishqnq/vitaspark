/**
 * Onboarding for NEW users (§3.3, §6, §7.3).
 *   3 value slides → realm multi-select (Social/Intellectual disabled "Coming soon")
 *   → inline value-first permission requests for selected heavy-permission realms
 *   → completeOnboarding(selected) which WRITES activatedRealms.
 *
 * §3.2 FIX: this writes to the SAME shared state every screen reads, so the
 * selection propagates to Dashboard / Sidebar / Today / Insights. There is no
 * separate "Connect Data Sources" screen — permissions are requested inline.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing, type } from '../../theme/theme';
import { PrimaryButton } from '../../components/ui';
import { PermissionCard } from '../../components/PermissionCard';
import { useAppState } from '../../state/AppStateContext';
import { REALM_ORDER, REALMS, RealmId } from '../../data/realms';
import { RootStackParamList } from '../../navigation/types';

type Phase = 'slides' | 'realms' | 'permissions';

const SLIDES = [
  {
    emoji: '🧵',
    title: 'See how it all connects',
    body: 'VitaSpark surfaces plain-language patterns across the parts of your life — never a single score.',
  },
  {
    emoji: '🔒',
    title: 'Private by design',
    body: 'Your data lives on your device. Insights are computed locally; nothing leaves without your say-so.',
  },
  {
    emoji: '🌱',
    title: 'Honest, gentle, yours',
    body: 'No grades, no judgment. Just quiet observations to help you notice what already matters to you.',
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { completeOnboarding, setPermission, permissions } = useAppState();

  const [phase, setPhase] = useState<Phase>('slides');
  const [slide, setSlide] = useState(0);
  const [selected, setSelected] = useState<RealmId[]>([]);

  // Selected realms that ask for a heavy permission (value-first, inline).
  const permissionRealms = useMemo(
    () => selected.filter((id) => REALMS[id].permission),
    [selected]
  );

  const toggle = (id: RealmId) => {
    if (!REALMS[id].selectable) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  };

  const finish = () => {
    completeOnboarding(selected);
    navigation.reset({ index: 0, routes: [{ name: 'Drawer' }] });
  };

  const nextFromSlides = () => {
    if (slide < SLIDES.length - 1) setSlide(slide + 1);
    else setPhase('realms');
  };

  const continueFromRealms = () => {
    if (permissionRealms.length > 0) setPhase('permissions');
    else finish();
  };

  // ───────────── SLIDES ─────────────
  if (phase === 'slides') {
    const s = SLIDES[slide];
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.slideTop}>
          <Pressable onPress={() => setPhase('realms')} hitSlop={10}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>
        <View style={styles.slideBody}>
          <LinearGradient colors={gradients.heroAccent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.slideIcon}>
            <Text style={{ fontSize: 38 }}>{s.emoji}</Text>
          </LinearGradient>
          <Text style={styles.slideTitle}>{s.title}</Text>
          <Text style={styles.slideText}>{s.body}</Text>
        </View>
        <View style={{ paddingHorizontal: spacing.xl }}>
          <View style={styles.dotsRow}>
            {SLIDES.map((_, i) => (
              <View key={i} style={[styles.pdot, i === slide && styles.pdotActive]} />
            ))}
          </View>
          <PrimaryButton label={slide < SLIDES.length - 1 ? 'Next' : 'Choose your realms'} onPress={nextFromSlides} />
        </View>
      </View>
    );
  }

  // ───────────── REALM MULTI-SELECT ─────────────
  if (phase === 'realms') {
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.xl }]}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 140 }}>
          <Text style={styles.heading}>What would you like to explore?</Text>
          <Text style={styles.headingSub}>Pick the realms that matter to you. You can change these anytime.</Text>

          <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
            {REALM_ORDER.map((id) => {
              const r = REALMS[id];
              const on = selected.includes(id);
              const disabled = !r.selectable;
              return (
                <Pressable
                  key={id}
                  onPress={() => toggle(id)}
                  disabled={disabled}
                  style={({ pressed }) => [
                    styles.realmRow,
                    on && { borderColor: r.accent, backgroundColor: r.accent + '0D' },
                    disabled && { opacity: 0.55 },
                    pressed && !disabled && { transform: [{ scale: 0.99 }] },
                  ]}
                >
                  <View style={[styles.realmEmoji, { backgroundColor: r.accent + '1A' }]}>
                    <Text style={{ fontSize: 22 }}>{r.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={type.h3}>{r.name}</Text>
                      {disabled ? (
                        <View style={styles.soon}>
                          <Text style={styles.soonText}>Coming soon</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[type.small, { marginTop: 2 }]}>{r.tagline}</Text>
                  </View>
                  <View style={[styles.check, on && { backgroundColor: r.accent, borderColor: r.accent }]}>
                    {on ? <Text style={styles.checkMark}>✓</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <View style={[styles.footerBar, { paddingBottom: insets.bottom + spacing.md }]}>
          <PrimaryButton
            label={selected.length === 0 ? 'Select at least one realm' : `Continue with ${selected.length}`}
            disabled={selected.length === 0}
            onPress={continueFromRealms}
          />
        </View>
      </View>
    );
  }

  // ───────────── INLINE VALUE-FIRST PERMISSIONS ─────────────
  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl }]}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 140 }}>
        <Text style={styles.heading}>A little access, a lot of value</Text>
        <Text style={styles.headingSub}>
          We only ask for what each realm needs. You can say no — that realm just stays quieter.
        </Text>
        <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
          {permissionRealms.map((id) => {
            const r = REALMS[id];
            const p = r.permission!;
            const status = permissions[p.key] ?? 'unset';
            return (
              <PermissionCard
                key={id}
                icon={r.emoji}
                title={p.title}
                subtitle={`for ${r.name}`}
                why={p.why}
                accent={r.accent}
                status={status}
                onAllow={() => setPermission(p.key, 'granted')}
                onDeny={() => setPermission(p.key, 'denied')}
                grantedBody={`Great — ${r.name} can read your data on-device. Nothing is uploaded.`}
                deniedBody={`Without this, the ${r.name} realm just stays quieter — no pressure. You can turn it on anytime in Settings.`}
              />
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.footerBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <PrimaryButton label="Start exploring" onPress={finish} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  slideTop: { paddingHorizontal: spacing.xl, alignItems: 'flex-end' },
  skip: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.inkMuted },
  slideBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  slideIcon: { width: 96, height: 96, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  slideTitle: { fontFamily: type.h1.fontFamily, fontSize: 26, color: colors.ink, textAlign: 'center' },
  slideText: { fontFamily: type.body.fontFamily, fontSize: 16, lineHeight: 24, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.md },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: spacing.xl },
  pdot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  pdotActive: { width: 22, backgroundColor: colors.primary },
  heading: { fontFamily: type.h1.fontFamily, fontSize: 24, color: colors.ink },
  headingSub: { fontFamily: type.body.fontFamily, fontSize: 15, lineHeight: 22, color: colors.inkMuted, marginTop: 6 },
  realmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  realmEmoji: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  soon: { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: colors.border },
  soonText: { fontFamily: type.small.fontFamily, fontSize: 10.5, color: colors.inkMuted },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: colors.onAccent, fontFamily: type.h3.fontFamily, fontSize: 14 },
  footerBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
