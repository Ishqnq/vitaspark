/**
 * Hamburger drawer (§5). Grouped:
 *   Overview        → Dashboard, Today
 *   Insights & AI   → Insights
 *   Wellness Dimensions → ACTIVATED REALMS ONLY (reads activatedRealms) + "+ Add a realm"
 *   footer "🔒 On-device · v1.0"
 * Active item highlighted; every destination reachable.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing, type } from '../theme/theme';
import { useAppState } from '../state/AppStateContext';
import { getRealm, orderRealms } from '../data/realms';

function NavItem({
  icon,
  label,
  active,
  onPress,
  accent = colors.primary,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onPress: () => void;
  accent?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        active && styles.itemActive,
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.itemIcon, { backgroundColor: active ? colors.primary + '1A' : 'transparent' }]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <Text style={[styles.itemLabel, active && { color: colors.primary, fontFamily: type.h3.fontFamily }]}>
        {label}
      </Text>
      {active ? <View style={[styles.activeBar, { backgroundColor: accent }]} /> : null}
    </Pressable>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <Text style={[type.label, styles.group]}>{children}</Text>;
}

export function Sidebar(props: DrawerContentComponentProps) {
  const { navigation } = props;
  const { activatedRealms, displayName } = useAppState();

  // Which tab is focused, to highlight Overview / Insights items.
  const drawerState = props.state;
  const activeRoute = drawerState.routes[drawerState.index];
  // Tabs is the only drawer screen; read its nested focused tab name.
  const tabState: any = activeRoute.state;
  const focusedTab: string | undefined = tabState?.routes?.[tabState.index]?.name;

  const nav = navigation as any;
  const goTab = (screen: string) => {
    nav.navigate('Tabs', { screen });
    navigation.closeDrawer();
  };
  const goRealm = (realmId: string) => {
    nav.getParent()?.navigate('Realm', { realmId });
    navigation.closeDrawer();
  };
  const goAddRealm = () => {
    nav.getParent()?.navigate('Settings');
    navigation.closeDrawer();
  };
  const goRoot = (screen: string) => {
    nav.getParent()?.navigate(screen);
    navigation.closeDrawer();
  };

  return (
    <View style={styles.root}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <LinearGradient colors={gradients.heroSurface} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
          <Text style={styles.brand}>VitaSpark</Text>
          <Text style={styles.tagline}>See how it all connects</Text>
        </LinearGradient>

        <View style={styles.body}>
          <GroupLabel>Overview</GroupLabel>
          <NavItem icon="◫" label="Dashboard" active={focusedTab === 'Dashboard'} onPress={() => goTab('Dashboard')} />
          <NavItem icon="◉" label="Today" active={focusedTab === 'Today'} onPress={() => goTab('Today')} />
          <NavItem icon="✨" label="Sparks" onPress={() => goRoot('Rewards')} />

          <GroupLabel>Insights &amp; AI</GroupLabel>
          <NavItem icon="✦" label="Insights" active={focusedTab === 'Insights'} onPress={() => goTab('Insights')} />
          <NavItem icon="📄" label="In-depth reports" onPress={() => goRoot('Reports')} />

          <GroupLabel>Wellness Dimensions</GroupLabel>
          {orderRealms(activatedRealms).map((id) => {
            const realm = getRealm(id);
            return (
              <NavItem key={id} icon={realm.emoji} label={realm.name} accent={realm.accent} onPress={() => goRealm(id)} />
            );
          })}
          {activatedRealms.length === 0 ? (
            <Text style={[type.small, { paddingHorizontal: spacing.md, marginBottom: spacing.sm }]}>
              No realms yet — add one to begin.
            </Text>
          ) : null}
          <Pressable onPress={goAddRealm} style={({ pressed }) => [styles.addItem, pressed && { opacity: 0.7 }]}>
            <Text style={styles.addText}>＋ Add a realm</Text>
          </Pressable>
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>🔒 On-device · v1.0</Text>
        <Text style={[type.small, { marginTop: 2 }]}>{displayName.trim() || 'You'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: { paddingTop: 56, paddingBottom: spacing.xl, paddingHorizontal: spacing.xl },
  brand: { fontFamily: type.display.fontFamily, fontSize: 24, color: colors.onHero },
  tagline: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.onHeroDim, marginTop: 2 },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  group: { marginTop: spacing.lg, marginBottom: spacing.sm, paddingHorizontal: spacing.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 11,
    paddingHorizontal: spacing.md,
    borderRadius: radii.tile,
  },
  itemActive: { backgroundColor: colors.primarySoft },
  itemIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  itemLabel: { fontFamily: type.body.fontFamily, fontSize: 15, color: colors.ink, flex: 1 },
  activeBar: { width: 4, height: 20, borderRadius: 2 },
  addItem: { paddingVertical: 11, paddingHorizontal: spacing.md, marginTop: 2 },
  addText: { fontFamily: type.h3.fontFamily, fontSize: 14, color: colors.primary },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.inkMuted },
});
