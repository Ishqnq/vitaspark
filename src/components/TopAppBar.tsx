/**
 * Top app bar shown on every in-app screen (§5):
 *   left  = hamburger (opens sidebar) + screen title
 *   right = "On-device 🔒" badge + Settings gear
 * Tapping the title/logo returns to Dashboard (no dead ends, §5).
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { colors, spacing, type } from '../theme/theme';
import { OnDeviceBadge } from './ui';
import { SparkBalance } from './credits';
import { useAppState } from '../state/AppStateContext';

export function TopAppBar({ title, showBack }: { title: string; showBack?: boolean }) {
  const navigation = useNavigation<any>();
  // The persistent Sparks pill reads the SAME balance every other surface uses
  // (the mirrored entitlements snapshot) — no separate source of truth.
  const { credits } = useAppState();

  const openSidebar = () => navigation.dispatch(DrawerActions.openDrawer());
  const goSettings = () => navigation.navigate('Settings');
  const goSparks = () => navigation.navigate('Rewards');
  const goHome = () =>
    navigation.navigate('Drawer', { screen: 'Tabs', params: { screen: 'Dashboard' } });

  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {showBack ? (
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.iconBtn}>
            <Text style={styles.icon}>‹</Text>
          </Pressable>
        ) : (
          <Pressable onPress={openSidebar} hitSlop={10} style={styles.iconBtn}>
            <Text style={styles.menuIcon}>☰</Text>
          </Pressable>
        )}
        <Pressable onPress={goHome} hitSlop={6}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </Pressable>
      </View>

      <View style={styles.sideRight}>
        <OnDeviceBadge compact />
        {/* Persistent Sparks pill — visible on every screen, taps to the Sparks hub */}
        <SparkBalance amount={credits} size="sm" onPress={goSparks} />
        <Pressable onPress={goSettings} hitSlop={10} style={styles.iconBtn}>
          <Text style={styles.gear}>⚙︎</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.canvas,
  },
  side: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  sideRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { fontSize: 22, color: colors.ink },
  icon: { fontSize: 30, color: colors.ink, marginTop: -4 },
  gear: { fontSize: 20, color: colors.inkMuted },
  title: { fontFamily: type.h2.fontFamily, fontSize: 19, color: colors.ink },
});
