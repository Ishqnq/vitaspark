/**
 * In-depth report preview (§ Prompt A.2).
 *
 * A nicely formatted on-screen, PDF-style report. Generation was STUBBED (no
 * real LLM call) — this just renders the canned, realm-scoped sections. "Save
 * as PDF" is a placeholder. Privacy framing is reinforced in the footer.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Screen } from '../../components/Screen';
import { Card, GhostButton } from '../../components/ui';
import { useNotice } from '../../components/NoticeSheet';
import { useAppState } from '../../state/AppStateContext';
import { getRealm } from '../../data/realms';
import { RootStackParamList } from '../../navigation/types';

export default function ReportPreviewScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ReportPreview'>>();
  const { reportId } = route.params;
  const { reports } = useAppState();
  const report = reports.find((r) => r.id === reportId);
  const notice = useNotice();

  if (!report) {
    return (
      <Screen title="Report" showBack>
        <Card>
          <Text style={type.bodyMuted}>This report is no longer available.</Text>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="Report" showBack>
      {/* PDF-style document */}
      <View style={styles.doc}>
        <View style={styles.docHeader}>
          <Text style={styles.brand}>VitaSpark</Text>
          <Text style={styles.docKicker}>In-depth wellness report</Text>
          <Text style={styles.docDate}>{report.dateLabel}</Text>
          <View style={styles.realmRow}>
            {report.realms.map((r) => (
              <View key={r} style={styles.realmChip}>
                <Text style={styles.realmChipText}>
                  {getRealm(r).emoji} {getRealm(r).name}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.docBody}>
          <Text style={styles.lead}>
            A gentle cross-realm read of your week. These are soft patterns drawn from your own signals — context to
            notice, never verdicts or scores.
          </Text>

          {report.sections.map((s, i) => (
            <View key={i} style={styles.section}>
              <Text style={styles.sectionHeading}>{s.heading}</Text>
              <Text style={styles.sectionBody}>{s.body}</Text>
            </View>
          ))}

          {report.sections.length === 0 ? (
            <Text style={type.bodyMuted}>
              No realms were active for this report. Activate a realm and generate again to see its section.
            </Text>
          ) : null}

          <View style={styles.closing}>
            <Text style={styles.closingText}>🔒 {report.closing}</Text>
          </View>
        </View>
      </View>

      <GhostButton
        label="⤓  Save as PDF"
        onPress={() =>
          notice.show({
            emoji: '⤓',
            title: 'Save as PDF — coming soon',
            body:
              'Exporting this report as a PDF arrives alongside the cloud backend. For now it lives here on-device as an on-screen preview.',
            note: '🔒 Nothing leaves your device.',
          })
        }
      />
      <Text style={[type.small, { textAlign: 'center' }]}>
        Generated {report.via === 'premium' ? 'with Premium' : `by spending sparks`} · stub, no real cloud call yet.
      </Text>

      {notice.node}
    </Screen>
  );
}

const styles = StyleSheet.create({
  doc: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  docHeader: {
    backgroundColor: colors.elevated,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { fontFamily: type.display.fontFamily, fontSize: 20, color: colors.primary },
  docKicker: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.onHero, marginTop: 2 },
  docDate: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.onHeroDim, marginTop: 6 },
  realmRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  realmChip: { backgroundColor: colors.heroChipBg, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  realmChipText: { fontFamily: type.small.fontFamily, fontSize: 12, color: colors.onHero },
  docBody: { padding: spacing.xl },
  lead: { fontFamily: type.body.fontFamily, fontSize: 15, lineHeight: 23, color: colors.inkMuted, fontStyle: 'italic' },
  section: { marginTop: spacing.xl },
  sectionHeading: { fontFamily: type.h2.fontFamily, fontSize: 17, color: colors.ink, marginBottom: 6 },
  sectionBody: { fontFamily: type.body.fontFamily, fontSize: 15, lineHeight: 23, color: colors.ink },
  closing: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  closingText: { fontFamily: type.small.fontFamily, fontSize: 12.5, lineHeight: 19, color: colors.inkMuted },
});
