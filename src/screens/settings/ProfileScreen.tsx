/** Profile (§7.13), inside Settings. Gradient avatar, name, member since,
 * "On-device 🔒", "N sources connected". */
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, OnDeviceBadge, SectionLabel } from '../../components/ui';
import { useAppState } from '../../state/AppStateContext';
import { initialsFrom } from '../../utils/displayName';

export default function ProfileScreen() {
  const { user, displayName, setDisplayName, permissions, activatedRealms } = useAppState();
  const sources = Object.values(permissions).filter((p) => p === 'granted').length;
  // Name + initials both derive from the SINGLE on-device displayName (fix 2).
  const initials = initialsFrom(displayName);

  return (
    <Screen title="Profile" showBack>
      <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <LinearGradient colors={gradients.avatar} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
          <Text style={styles.initials}>{initials}</Text>
        </LinearGradient>
        <Text style={[type.h1, { marginTop: spacing.lg }]}>{displayName.trim() || 'You'}</Text>
        <Text style={type.bodyMuted}>Member since {user?.memberSince || '—'}</Text>
        <View style={{ marginTop: spacing.md }}>
          <OnDeviceBadge />
        </View>
      </View>

      <Card>
        <SectionLabel>Display name</SectionLabel>
        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Add a name"
          placeholderTextColor={colors.inkFaint}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />
        <Text style={[type.small, { marginTop: spacing.sm }]}>
          Shown in your greeting and profile. Stored on this device only 🔒
        </Text>
      </Card>

      <Card>
        <SectionLabel>At a glance</SectionLabel>
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={type.statBig}>{activatedRealms.length}</Text>
            <Text style={type.small}>Active realms</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={type.statBig}>{sources}</Text>
            <Text style={type.small}>Sources connected</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionLabel>Account</SectionLabel>
        <Text style={type.body}>{user?.email || '—'}</Text>
        <Text style={[type.small, { marginTop: spacing.md }]}>
          Your profile and all wellness data are stored on this device only.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: type.display.fontFamily, fontSize: 34, color: colors.onAccent },
  statRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  divider: { width: 1, height: 40, backgroundColor: colors.border },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    marginTop: spacing.sm,
    fontFamily: type.body.fontFamily,
    fontSize: 15,
    color: colors.ink,
  },
});
