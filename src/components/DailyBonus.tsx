/**
 * Daily bonus (§ Prompt PART 4) — a GUARANTEED once-per-day gift for showing up.
 *
 * NOT a wheel / gamble / loot box: the spark amount is FIXED (`creditRules
 * .dailyBonus`), there are no odds, no "you could win", no loss, no real-money
 * value. Only the FLAVOR (copy + an optional reflection prompt) rotates, chosen
 * deterministically by the day — never randomized. The once-per-day limit is
 * enforced server-authoritatively in the entitlements service (the device clock
 * is not trusted as the source of truth).
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, type } from '../theme/theme';
import { Card } from './ui';
import { CelebrationModal } from './celebrate';
import { useAppState } from '../state/AppStateContext';
import { creditRules, dailyBonusFlavors } from '../data/mockData';

export function DailyBonus() {
  const { dailyBonusAvailable, claimDailyBonus } = useAppState();
  const available = dailyBonusAvailable();
  const [celebration, setCelebration] = useState<{ flavorIndex: number } | null>(null);

  const onClaim = async () => {
    const res = await claimDailyBonus();
    if (res.granted) setCelebration({ flavorIndex: res.flavorIndex });
  };

  const flavor = celebration ? dailyBonusFlavors[celebration.flavorIndex] : null;

  return (
    <>
      {available ? (
        <Pressable onPress={onClaim}>
          <Card style={styles.cardReady}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Text style={{ fontSize: 28 }}>🎁</Text>
              <View style={{ flex: 1 }}>
                <Text style={type.h3}>Your daily bonus is ready</Text>
                <Text style={[type.small, { marginTop: 2 }]}>
                  A small, guaranteed thank-you for showing up — same gift every day, no spinning.
                </Text>
              </View>
              <View style={styles.claimPill}>
                <Text style={styles.claimPillText}>Claim</Text>
              </View>
            </View>
          </Card>
        </Pressable>
      ) : (
        <Card style={styles.cardDone}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Text style={{ fontSize: 24 }}>✅</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.body}>Daily bonus claimed</Text>
              <Text style={[type.small, { marginTop: 2 }]}>A fresh one arrives tomorrow. No rush, nothing lost.</Text>
            </View>
          </View>
        </Card>
      )}

      <CelebrationModal
        visible={!!flavor}
        emoji={flavor?.emoji ?? '🎁'}
        title={flavor?.title ?? 'Daily bonus'}
        blurb={flavor?.blurb ?? ''}
        accentColor={colors.emerald}
        ctaLabel="Thanks"
        onClose={() => setCelebration(null)}
        footer={
          <View style={styles.footer}>
            <Text style={styles.footerSpark}>＋{creditRules.dailyBonus} ✨</Text>
            {flavor?.prompt ? <Text style={[type.bodyMuted, { marginTop: spacing.sm, textAlign: 'center' }]}>{flavor.prompt}</Text> : null}
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  cardReady: { borderWidth: 1.5, borderColor: colors.primary + '40', backgroundColor: colors.primarySoft },
  cardDone: { backgroundColor: colors.surfaceMuted },
  claimPill: { backgroundColor: colors.primary, borderRadius: radii.pill, paddingHorizontal: 16, paddingVertical: 9 },
  claimPillText: { fontFamily: type.h3.fontFamily, fontSize: 14, color: colors.onAccent },
  footer: { marginTop: spacing.lg, alignItems: 'center' },
  footerSpark: { fontFamily: type.h2.fontFamily, fontSize: 22, color: colors.emerald },
});
