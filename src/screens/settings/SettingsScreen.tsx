/**
 * Settings (§7.11) — single home opened by the gear.
 *   Profile · Preferences → Realms & permissions (on/off drives activatedRealms;
 *   removing deletes that realm's data) · Privacy Center · App settings
 *   (Units, Theme "Dark mode coming soon", Notifications) · Support · Sign out.
 *
 * §3.2: the realm switches here write to the SAME activatedRealms that
 * onboarding writes and every screen reads.
 */
import React from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { activeThemeName, colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, SectionLabel } from '../../components/ui';
import { useAppState } from '../../state/AppStateContext';
import { useLocalPrefs } from '../../hooks/useLocalStore';
import { useNotice } from '../../components/NoticeSheet';
import { REALM_ORDER, REALMS, RealmId } from '../../data/realms';
import { RootStackParamList } from '../../navigation/types';
import { confirmAction } from '../../utils/confirm';

function Row({
  icon,
  label,
  sub,
  onPress,
  right,
  danger,
}: {
  icon?: string;
  label: string;
  sub?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && onPress ? { backgroundColor: colors.surfaceMuted } : null]}
    >
      {icon ? <Text style={styles.rowIcon}>{icon}</Text> : null}
      <View style={{ flex: 1 }}>
        <Text style={[type.body, danger && { color: colors.aqiUnhealthy }]}>{label}</Text>
        {sub ? <Text style={type.small}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <Text style={styles.chev}>›</Text> : null)}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, displayName, activatedRealms, isRealmActive, toggleRealm, signOut, credits, streak, tier } = useAppState();
  // Units + notification preference persist on-device (survive restart).
  const { prefs, setUnits, setNotifications } = useLocalPrefs();
  const units = prefs?.units ?? 'metric';
  const notifications = prefs?.notifications ?? true;
  const notice = useNotice();

  const onToggleRealm = (id: RealmId) => {
    if (isRealmActive(id)) {
      confirmAction({
        title: `Remove ${REALMS[id].name}?`,
        message: 'Turning this off removes the realm and deletes its data from this device.',
        confirmLabel: 'Remove',
        destructive: true,
        onConfirm: () => toggleRealm(id),
      });
    } else {
      toggleRealm(id);
    }
  };

  const onSignOut = () => {
    confirmAction({
      title: 'Sign out?',
      message: 'You can sign back in anytime.',
      confirmLabel: 'Sign out',
      destructive: true,
      onConfirm: () => {
        signOut();
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      },
    });
  };

  return (
    <Screen title="Settings" showBack>
      {/* Profile */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Row icon="👤" label={displayName.trim() || 'Your profile'} sub={user?.email} onPress={() => navigation.navigate('Profile')} />
      </Card>

      {/* Realms & permissions */}
      <View>
        <SectionLabel>Realms &amp; permissions</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {REALM_ORDER.map((id, i) => {
            const r = REALMS[id];
            const active = isRealmActive(id);
            return (
              <View key={id} style={[styles.row, i > 0 && styles.rowBorder]}>
                <Text style={styles.rowIcon}>{r.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={type.body}>{r.name}</Text>
                    {!r.selectable ? <Text style={styles.soon}>Coming soon</Text> : null}
                  </View>
                  <Text style={type.small}>{r.tagline}</Text>
                </View>
                <Switch
                  value={active}
                  disabled={!r.selectable}
                  onValueChange={() => onToggleRealm(id)}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor={Platform.OS === 'android' ? (active ? colors.onAccent : colors.inkFaint) : undefined}
                />
              </View>
            );
          })}
        </Card>
        <Text style={[type.small, { marginTop: spacing.sm }]}>
          {activatedRealms.length} active · removing a realm deletes its data from this device.
        </Text>
      </View>

      {/* Plan & rewards */}
      <View>
        <SectionLabel>Plan &amp; rewards</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <Row
            icon="✨"
            label="Sparks"
            sub={`${credits} sparks · ${streak.count}-day streak`}
            onPress={() => navigation.navigate('Rewards')}
          />
          <View style={styles.rowBorder} />
          <Row
            icon="📄"
            label="In-depth reports"
            sub="Unlock with sparks, or go Premium"
            onPress={() => navigation.navigate('Reports')}
          />
          <View style={styles.rowBorder} />
          <Row
            icon="⭐"
            label="Plan"
            sub={tier === 'premium' ? 'Premium · unlimited, instant reports' : 'Basic (free) · earn your way to reports'}
            right={<Text style={[type.body, { color: colors.primary }]}>{tier === 'premium' ? 'Premium' : 'Upgrade'}</Text>}
            onPress={() => navigation.navigate('Reports')}
          />
        </Card>
      </View>

      {/* Privacy */}
      <View>
        <SectionLabel>Privacy</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <Row icon="🔒" label="Privacy Center" sub="Sources, permissions, consent, data" onPress={() => navigation.navigate('PrivacyCenter')} />
        </Card>
      </View>

      {/* App settings */}
      <View>
        <SectionLabel>App settings</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <Row
            icon="📏"
            label="Units"
            right={
              <Pressable onPress={() => setUnits(units === 'metric' ? 'imperial' : 'metric')}>
                <Text style={[type.body, { color: colors.primary }]}>{units === 'metric' ? 'Metric' : 'Imperial'}</Text>
              </Pressable>
            }
          />
          <View style={styles.rowBorder} />
          <Row
            icon="🎨"
            label="Theme"
            sub={activeThemeName === 'dark' ? 'Dark' : 'Light'}
            right={<Text style={[type.small, { color: colors.primary }]}>Dark · default</Text>}
          />
          <View style={styles.rowBorder} />
          <Row
            icon="🔔"
            label="Notifications"
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ true: colors.primary, false: colors.border }}
                thumbColor={Platform.OS === 'android' ? (notifications ? colors.onAccent : colors.inkFaint) : undefined}
              />
            }
          />
          <View style={styles.rowBorder} />
          <Row
            icon="🔄"
            label="Cross-device sync"
            sub="On-device only for now"
            right={<Text style={[type.small, { color: colors.inkFaint }]}>Coming soon</Text>}
            onPress={() =>
              notice.show({
                emoji: '🔄',
                title: 'Cross-device sync — coming soon',
                body:
                  'Today everything lives only on this device. Sync across devices will arrive once accounts and the backend are set up — and it’ll stay opt-in.',
                note: '🔒 Nothing is uploaded right now.',
              })
            }
          />
        </Card>
      </View>

      {/* Support */}
      <View>
        <SectionLabel>Support</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <Row
            icon="💚"
            label="Wellbeing resources"
            sub="Helplines & support, when you need them"
            onPress={() =>
              notice.show({
                emoji: '💚',
                title: 'Wellbeing resources',
                body:
                  'If you’re struggling, you deserve support. A curated list of helplines and resources will live here soon. If you need help right now, please reach out to a local helpline or someone you trust.',
              })
            }
          />
          <View style={styles.rowBorder} />
          <Row
            icon="❓"
            label="Help"
            onPress={() =>
              notice.show({
                emoji: '❓',
                title: 'Help — coming soon',
                body: 'Guides and support will live here. For now, your data stays private on this device.',
              })
            }
          />
          <View style={styles.rowBorder} />
          <Row
            icon="ℹ️"
            label="About VitaSpark"
            sub="v1.0 · private by design"
            onPress={() =>
              notice.show({
                emoji: 'ℹ️',
                title: 'About VitaSpark',
                body:
                  'VitaSpark v1.0 — plain-language, cross-signal wellness insights across your realms. Never a single score. Your data lives on this device.',
                note: '🔒 Private by design.',
              })
            }
          />
        </Card>
      </View>

      {/* Sign out */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Row icon="↩︎" label="Sign out" danger onPress={onSignOut} />
      </Card>

      {notice.node}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  chev: { fontSize: 22, color: colors.inkFaint },
  soon: { fontFamily: type.small.fontFamily, fontSize: 10.5, color: colors.inkMuted, backgroundColor: colors.surfaceMuted, paddingHorizontal: 7, paddingVertical: 2, borderRadius: radii.pill, overflow: 'hidden' },
});
