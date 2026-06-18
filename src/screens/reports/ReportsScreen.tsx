/**
 * In-depth reports — the premium feature (§ Prompt A.2/A.3).
 *
 * Two doors, both real:
 *   - Credits UNLOCK reports: spend `reportCost` ✨ (the free+earn path).
 *   - Premium ACCELERATES: pay → generate freely, no spend, no wait (more/faster).
 *
 * Reports conceptually use a CLOUD AI, so consent is explicit & per-report:
 *   first-ever report → one-time disclosure; every generation → consent sheet
 *   listing the specific derived metrics, with a user-set "Always allow" toggle.
 * The cloud call is STUBBED.
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, PrimaryButton, SectionLabel } from '../../components/ui';
import { SparkBalance, SparkProgress } from '../../components/credits';
import { useNotice } from '../../components/NoticeSheet';
import { ReportDisclosure, ReportConsentSheet } from '../../components/ReportConsentSheet';
import { useAppState } from '../../state/AppStateContext';
import { confirmAction } from '../../utils/confirm';
import { orderRealms } from '../../data/realms';
import { creditRules, reportDerivedMetrics } from '../../data/mockData';

export default function ReportsScreen() {
  const navigation = useNavigation<any>();
  const {
    tier,
    credits,
    reports,
    activatedRealms,
    cloudReportConsent,
    reportDisclosureSeen,
    markReportDisclosureSeen,
    setCloudReportConsent,
    setTier,
  } = useAppState();

  const [disclosureVisible, setDisclosureVisible] = useState(false);
  const [consentVisible, setConsentVisible] = useState(false);
  const notice = useNotice();

  const cost = creditRules.reportCost;
  const canViaPremium = tier === 'premium';
  const canViaCredits = credits >= cost;
  const consentOff = cloudReportConsent === 'off';

  const metrics = orderRealms(activatedRealms)
    .map((r) => reportDerivedMetrics[r])
    .filter((m): m is string => !!m);

  // HONEST coming-soon (§ Prompt PART 4): in-depth reports genuinely need the
  // not-yet-built cloud backend. After the real consent flow we say so plainly —
  // we do NOT fabricate a report and we do NOT spend the user's sparks.
  const doGenerate = () => {
    notice.show({
      emoji: '🛠️',
      title: 'In-depth reports are coming soon',
      body:
        'The consent step is real, but the cloud AI that writes in-depth reports isn’t connected yet. They’ll generate here once the backend is live.',
      note: canViaPremium
        ? '🔒 Nothing was sent. Premium will generate these freely at launch.'
        : `🔒 Nothing was sent — your ${credits} ✨ are untouched. Unlocking will cost ${cost} ✨ at launch.`,
      ctaLabel: 'Got it',
    });
  };

  const proceedConsent = () => {
    if (cloudReportConsent === 'always') doGenerate();
    else setConsentVisible(true);
  };

  const onStart = () => {
    if (consentOff) {
      confirmAction({
        title: 'Cloud reports are off',
        message:
          'In-depth reports use a cloud AI, which is currently turned off. Turn it on in the Privacy Center to continue.',
        confirmLabel: 'Open Privacy Center',
        cancelLabel: 'Not now',
        onConfirm: () => navigation.navigate('PrivacyCenter'),
      });
      return;
    }
    if (!reportDisclosureSeen) {
      setDisclosureVisible(true); // one-time disclosure first
      return;
    }
    proceedConsent();
  };

  return (
    <Screen title="In-depth reports" showBack>
      {/* Unlock status */}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={type.h2}>📄 In-depth report</Text>
          <SparkBalance amount={credits} onPress={() => navigation.navigate('Rewards')} />
        </View>
        <Text style={[type.bodyMuted, { marginTop: 6 }]}>
          A richer, PDF-style read across your activated realms — written by a cloud AI from minimized, derived
          metrics. Your everyday insights stay on-device.
        </Text>

        <View style={styles.soonChip}>
          <Text style={styles.soonChipText}>🛠️ Coming soon · backend not connected yet</Text>
        </View>

        {canViaPremium ? (
          <View style={styles.premiumNote}>
            <Text style={[type.body, { color: colors.primaryDeep }]}>⭐ Premium — generate freely, no spend, no wait.</Text>
          </View>
        ) : (
          <View style={{ marginTop: spacing.lg }}>
            <SparkProgress amount={credits} target={cost} />
          </View>
        )}

        <View style={{ marginTop: spacing.lg }}>
          <PrimaryButton
            label={canViaPremium ? 'Generate report' : canViaCredits ? `Unlock with ${cost} ✨` : `Need ${cost - credits} more ✨`}
            onPress={onStart}
            disabled={!canViaPremium && !canViaCredits}
          />
          {!canViaPremium && !canViaCredits ? (
            <Text style={[type.small, { textAlign: 'center', marginTop: spacing.sm }]} onPress={() => navigation.navigate('Rewards')}>
              Keep earning sparks → see ways to earn
            </Text>
          ) : null}
        </View>
      </Card>

      {/* Free + earn is a real, complete path */}
      <Card>
        <SectionLabel>Two ways in</SectionLabel>
        <View style={styles.wayRow}>
          <Text style={styles.wayEmoji}>✨</Text>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>Earn it (free)</Text>
            <Text style={type.small}>Spend {cost} sparks you earned by showing up. A complete path — no payment needed.</Text>
          </View>
        </View>
        <View style={styles.wayRow}>
          <Text style={styles.wayEmoji}>⭐</Text>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>Go Premium (faster)</Text>
            <Text style={type.small}>Paying just gives you more reports, instantly — it’s an accelerator, not the only door.</Text>
          </View>
        </View>
        {!canViaPremium ? (
          <Pressable
            onPress={() =>
              confirmAction({
                title: 'Go Premium?',
                message: 'Mock upgrade — no real billing yet. Real Premium (and instant reports) arrive once the backend is connected.',
                confirmLabel: 'Upgrade (mock)',
                onConfirm: () => setTier('premium'),
              })
            }
            style={({ pressed }) => [styles.upgradeBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.upgradeText}>⭐ Go Premium</Text>
          </Pressable>
        ) : null}
      </Card>

      {/* Past reports */}
      <View>
        <SectionLabel>Your reports</SectionLabel>
        {reports.length === 0 ? (
          <Card>
            <Text style={type.bodyMuted}>
              Your in-depth reports will appear here once the cloud backend is connected.
            </Text>
          </Card>
        ) : (
          reports.map((r) => (
            <Pressable key={r.id} onPress={() => navigation.navigate('ReportPreview', { reportId: r.id })}>
              <Card style={{ marginBottom: spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={type.h3}>{r.title}</Text>
                    <Text style={type.small}>
                      {r.dateLabel} · {r.realms.length} realm{r.realms.length === 1 ? '' : 's'} · {r.via === 'premium' ? 'Premium' : 'Unlocked with sparks'}
                    </Text>
                  </View>
                  <Text style={{ color: colors.primary, fontSize: 18 }}>›</Text>
                </View>
              </Card>
            </Pressable>
          ))
        )}
      </View>

      <ReportDisclosure
        visible={disclosureVisible}
        onAccept={() => {
          markReportDisclosureSeen();
          setDisclosureVisible(false);
          proceedConsent();
        }}
        onClose={() => setDisclosureVisible(false)}
      />

      <ReportConsentSheet
        visible={consentVisible}
        metrics={metrics}
        onGenerate={(alwaysAllow) => {
          if (alwaysAllow) setCloudReportConsent('always');
          setConsentVisible(false);
          doGenerate();
        }}
        onClose={() => setConsentVisible(false)}
      />

      {/* Honest coming-soon notice (no fabricated report, no spend). */}
      {notice.node}
    </Screen>
  );
}

const styles = StyleSheet.create({
  premiumNote: {
    marginTop: spacing.lg,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.tile,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '33',
  },
  soonChip: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  soonChipText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.inkMuted },
  wayRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', paddingVertical: 8 },
  wayEmoji: { fontSize: 22, width: 28, textAlign: 'center' },
  upgradeBtn: {
    marginTop: spacing.md,
    minHeight: 48,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeText: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.primary },
});
