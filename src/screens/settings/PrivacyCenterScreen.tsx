/**
 * Privacy Center (§7.12), inside Settings.
 *  hero "Your data lives on your device." · Connected Sources (toggles) ·
 *  granular Permissions · Consent Controls → Cloud answers (Off/Ask/Always) ·
 *  Export · Delete (destructive red + confirm) · Audit Log (🔒 vs ☁ + timestamps).
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, GhostButton, SectionLabel } from '../../components/ui';
import { ConsentSheet } from '../../components/ConsentSheet';
import { useNotice } from '../../components/NoticeSheet';
import { useAppState } from '../../state/AppStateContext';
import { confirmAction } from '../../utils/confirm';
import { auditLog } from '../../data/mockData';

const SOURCES = [
  { key: 'health', label: 'Health Connect', sub: 'Steps, heart rate, sleep' },
  { key: 'location', label: 'Location', sub: 'Local air quality & weather' },
  { key: 'usage', label: 'App usage', sub: 'Screen-time summary' },
];

const PERMISSIONS = [
  { key: 'health', label: 'Health & activity' },
  { key: 'location', label: 'Approximate location' },
  { key: 'usage', label: 'App usage access' },
];

export default function PrivacyCenterScreen() {
  const { permissions, setPermission, cloudAnswersMode, setCloudAnswersMode, cloudReportConsent, setCloudReportConsent, deleteAllData } =
    useAppState();
  const [consentVisible, setConsentVisible] = useState(false);
  const [reportConsentVisible, setReportConsentVisible] = useState(false);
  const notice = useNotice();

  const grant = (key: string) => permissions[key] === 'granted';

  const onDelete = () => {
    confirmAction({
      title: 'Delete all data?',
      message: 'This permanently deletes your VitaSpark data from this device. This can’t be undone.',
      confirmLabel: 'Delete everything',
      destructive: true,
      onConfirm: () => {
        deleteAllData();
        notice.show({ emoji: '🧹', title: 'Done', body: 'Your on-device VitaSpark data has been deleted.' });
      },
    });
  };

  const onExport = () =>
    notice.show({
      emoji: '⤓',
      title: 'Export — coming soon',
      body:
        'A downloadable copy of your on-device data will be available here once the export builder ships. Your data never leaves the device until you explicitly export it.',
      note: '🔒 On-device only.',
    });

  const cloudLabel = cloudAnswersMode === 'off' ? 'Off' : cloudAnswersMode === 'always' ? 'Always allow' : 'Ask each time';
  const reportLabel = cloudReportConsent === 'off' ? 'Off' : cloudReportConsent === 'always' ? 'Always allow' : 'Ask each time';

  return (
    <Screen title="Privacy Center" showBack>
      {/* Hero */}
      <LinearGradient colors={gradients.heroSurface} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Text style={{ fontSize: 26 }}>🔒</Text>
        <Text style={styles.heroTitle}>Your data lives on your device.</Text>
        <Text style={styles.heroSub}>Insights are computed locally. Nothing leaves without your explicit say-so.</Text>
      </LinearGradient>

      {/* Connected sources */}
      <View>
        <SectionLabel>Connected sources</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {SOURCES.map((s, i) => (
            <View key={s.key} style={[styles.row, i > 0 && styles.border]}>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{s.label}</Text>
                <Text style={type.small}>{s.sub}</Text>
              </View>
              <Switch
                value={grant(s.key)}
                onValueChange={(v) => setPermission(s.key, v ? 'granted' : 'denied')}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            </View>
          ))}
        </Card>
      </View>

      {/* Granular permissions */}
      <View>
        <SectionLabel>Permissions</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {PERMISSIONS.map((p, i) => (
            <View key={p.key} style={[styles.row, i > 0 && styles.border]}>
              <Text style={[type.body, { flex: 1 }]}>{p.label}</Text>
              <Text style={[type.small, { color: grant(p.key) ? colors.emerald : colors.inkFaint }]}>
                {grant(p.key) ? 'Granted' : 'Not granted'}
              </Text>
            </View>
          ))}
        </Card>
      </View>

      {/* Consent controls */}
      <View style={{ gap: spacing.md }}>
        <SectionLabel>Consent controls</SectionLabel>
        <Pressable onPress={() => setConsentVisible(true)}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={type.h3}>☁️ Cloud answers</Text>
                <Text style={[type.small, { marginTop: 2 }]}>How questions that need the cloud are handled.</Text>
              </View>
              <Text style={[type.body, { color: colors.primary }]}>{cloudLabel}</Text>
            </View>
          </Card>
        </Pressable>
        <Pressable onPress={() => setReportConsentVisible(true)}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={type.h3}>📄 Cloud reports</Text>
                <Text style={[type.small, { marginTop: 2 }]}>How in-depth reports use the cloud AI (per-report by default).</Text>
              </View>
              <Text style={[type.body, { color: colors.primary }]}>{reportLabel}</Text>
            </View>
          </Card>
        </Pressable>
      </View>

      {/* Export / Delete */}
      <View style={{ gap: spacing.md }}>
        <GhostButton label="⤓  Export my data" onPress={onExport} />
        <Pressable onPress={onDelete} style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.deleteText}>Delete all data</Text>
          <Text style={styles.deleteSub}>Permanently deletes · can’t be undone</Text>
        </Pressable>
      </View>

      {/* Audit log */}
      <View>
        <SectionLabel>Audit log</SectionLabel>
        <Card>
          {auditLog.map((a, i) => (
            <View key={a.id} style={[styles.auditRow, i > 0 && styles.border]}>
              <Text style={styles.auditMark}>{a.where === 'cloud' ? '☁️' : '🔒'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{a.label}</Text>
                <Text style={type.small}>
                  {a.where === 'cloud' ? 'Cloud' : 'On-device'} · {a.when}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      </View>

      <ConsentSheet
        visible={consentVisible}
        current={cloudAnswersMode}
        mode="settings"
        onChoose={(m) => {
          setCloudAnswersMode(m);
          setConsentVisible(false);
        }}
        onClose={() => setConsentVisible(false)}
      />

      <ConsentSheet
        visible={reportConsentVisible}
        current={cloudReportConsent}
        mode="settings"
        subject="reports"
        onChoose={(m) => {
          setCloudReportConsent(m);
          setReportConsentVisible(false);
        }}
        onClose={() => setReportConsentVisible(false)}
      />

      {notice.node}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radii.card, padding: spacing.xl },
  heroTitle: { fontFamily: type.h1.fontFamily, fontSize: 22, color: colors.onHero, marginTop: spacing.sm },
  heroSub: { fontFamily: type.body.fontFamily, fontSize: 14, lineHeight: 21, color: colors.onHeroDim, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  deleteBtn: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  deleteText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.danger },
  deleteSub: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.danger, marginTop: 2 },
  auditRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  auditMark: { fontSize: 16, width: 24, textAlign: 'center' },
});
