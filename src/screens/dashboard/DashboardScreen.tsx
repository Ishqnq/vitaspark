/**
 * Dashboard — "Know your realms" hub (§7.4). Organized BY REALM (distinct from
 * Today, which is by time). A card per ACTIVATED realm → realm detail, a
 * "+ Add a realm" tile, and a quiet "Check insights →". NO scores.
 *
 * Reads activatedRealms (§3.2) — onboarding selection shows up here directly.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { RealmCard } from '../../components/domain';
import { useAppState } from '../../state/AppStateContext';
import { firstNameOf } from '../../utils/displayName';
import { orderRealms } from '../../data/realms';
import { realmCardSeries, realmStatusLine, insights } from '../../data/mockData';

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { activatedRealms, isReturningUser, displayName } = useAppState();
  const realms = orderRealms(activatedRealms);
  const firstName = firstNameOf(displayName);

  // Honest early state for new users (§6): at most one tentative insight.
  const earlyInsight = insights.find((i) => i.earlyStateSafe);

  return (
    <Screen title="Dashboard">
      <View>
        <Text style={type.label}>Hello{firstName ? `, ${firstName}` : ''}</Text>
        <Text style={type.display}>Know your realms</Text>
        <Text style={[type.bodyMuted, { marginTop: 4 }]}>
          A window into each part of your life — and how they connect.
        </Text>
      </View>

      {!isReturningUser ? (
        <View style={styles.earlyCard}>
          <Text style={styles.earlySpark}>🌱</Text>
          <Text style={type.h3}>Still gathering your days</Text>
          <Text style={[type.bodyMuted, { marginTop: 4 }]}>
            We need a few more days of signal to find something real. Here’s one early, low-confidence hunch in the
            meantime.
          </Text>
          {earlyInsight ? (
            <Pressable onPress={() => navigation.navigate('Insights')} style={styles.earlyInsight}>
              <Text style={[type.small, { color: colors.primary }]}>Tentative · tap to explore</Text>
              <Text style={[type.body, { marginTop: 2 }]}>{earlyInsight.statement}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {realms.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={type.h3}>No realms yet</Text>
          <Text style={[type.bodyMuted, { marginTop: 4 }]}>Add a realm to start seeing your patterns.</Text>
        </View>
      ) : (
        <View style={{ marginTop: spacing.sm }}>
          {realms.map((id) => (
            <RealmCard
              key={id}
              id={id}
              statusLine={realmStatusLine[id]}
              series={realmCardSeries[id]}
              onPress={() => navigation.getParent()?.navigate('Realm', { realmId: id })}
            />
          ))}
        </View>
      )}

      <Pressable
        onPress={() => navigation.getParent()?.navigate('Settings')}
        style={({ pressed }) => [styles.addTile, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.addPlus}>＋</Text>
        <View>
          <Text style={type.h3}>Add a realm</Text>
          <Text style={type.small}>Bring another dimension into view</Text>
        </View>
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Insights')} style={styles.checkInsights}>
        <Text style={[type.h3, { color: colors.primary }]}>Check insights →</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  earlyCard: {
    backgroundColor: colors.emeraldSoft,
    borderRadius: radii.card,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.emerald + '33',
  },
  earlySpark: { fontSize: 26, marginBottom: 6 },
  earlyInsight: {
    backgroundColor: colors.surface,
    borderRadius: radii.tile,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.card,
    padding: spacing.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  addPlus: { fontSize: 26, color: colors.primary, fontFamily: type.h1.fontFamily },
  checkInsights: { alignItems: 'center', paddingVertical: spacing.md },
});
