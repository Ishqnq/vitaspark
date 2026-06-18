/** Higher-level VitaSpark components composed from primitives + charts. */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow, spacing, type } from '../theme/theme';
import { Card, SectionLabel, Txt } from './ui';
import { BarSeries, Sparkline } from './charts';
import { getRealm, RealmId } from '../data/realms';
import { Insight } from '../data/mockData';

/** Confidence shown as words + a soft dot meter — never a numeric score. */
export function ConfidenceBadge({ level }: { level: Insight['confidence'] }) {
  const map = {
    tentative: { label: 'Tentative', dots: 1 },
    emerging: { label: 'Emerging', dots: 2 },
    consistent: { label: 'Consistent', dots: 3 },
  } as const;
  const { label, dots } = map[level];
  return (
    <View style={styles.confRow}>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[styles.dot, { backgroundColor: i < dots ? colors.primary : colors.border }]}
          />
        ))}
      </View>
      <Text style={styles.confText}>{label} confidence</Text>
    </View>
  );
}

/** Large primary stat tile (Physical hero, Today snapshot). */
export function StatTile({
  label,
  value,
  unit,
  series,
  accent = colors.primary,
}: {
  label: string;
  value: string | number;
  unit?: string;
  series?: number[];
  accent?: string;
}) {
  return (
    <View style={styles.statTile}>
      <Text style={type.label}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 4 }}>
        <Text style={[type.stat, { color: colors.ink }]}>{value}</Text>
        {unit ? <Text style={[type.small, { marginLeft: 6, marginBottom: 4 }]}>{unit}</Text> : null}
      </View>
      {series ? (
        <View style={{ marginTop: spacing.sm }}>
          <Sparkline data={series} color={accent} width={130} height={36} />
        </View>
      ) : null}
    </View>
  );
}

/** Small compact metric used in Today snapshot grid. */
export function MiniStat({
  label,
  value,
  accent = colors.primary,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <View style={styles.miniStat}>
      <View style={[styles.miniDot, { backgroundColor: accent }]} />
      <Text style={[type.label, { marginBottom: 2 }]}>{label}</Text>
      <Text style={type.h3}>{value}</Text>
    </View>
  );
}

/** "How this connects" — secondary, lower-contrast card (§8 hierarchy). */
export function HowThisConnects({ text }: { text: string }) {
  return (
    <View style={styles.connectCard}>
      <Text style={[type.label, { color: colors.primary }]}>How this connects</Text>
      <Text style={[type.bodyMuted, { marginTop: 6 }]}>{text}</Text>
    </View>
  );
}

/** Dashboard "Know your realms" card → realm detail. */
export function RealmCard({
  id,
  statusLine,
  series,
  onPress,
}: {
  id: RealmId;
  statusLine: string;
  series: number[];
  onPress: () => void;
}) {
  const realm = getRealm(id);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.realmCard, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
          <View style={[styles.realmIcon, { backgroundColor: realm.accent + '1A' }]}>
            <Text style={{ fontSize: 20 }}>{realm.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.h3}>{realm.name}</Text>
            <Text style={[type.small, { marginTop: 2 }]} numberOfLines={1}>
              {statusLine}
            </Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: spacing.md }}>
        {series.length > 0 ? (
          <Sparkline data={series} color={realm.accent} width={150} height={40} />
        ) : (
          <View style={{ height: 40 }} />
        )}
        <Text style={[styles.openLink, { color: realm.accent }]}>Open realm →</Text>
      </View>
    </Pressable>
  );
}

/** Full evidence insight card (Insights screen). */
export function InsightCard({
  insight,
  onFeedback,
}: {
  insight: Insight;
  onFeedback?: (v: 'up' | 'down') => void;
}) {
  return (
    <Card style={{ marginBottom: spacing.lg }}>
      <Text style={type.h3}>{insight.statement}</Text>
      <Text style={[type.bodyMuted, { marginTop: 6 }]}>{insight.detail}</Text>

      <View style={{ marginTop: spacing.lg, marginBottom: spacing.md }}>
        <BarSeries data={insight.series.map((v) => v + 2)} color={colors.primary} width={260} height={54} />
      </View>

      <SectionLabel style={{ marginTop: spacing.sm }}>Contributing factors</SectionLabel>
      <View style={styles.factorWrap}>
        {insight.factors.map((f) => (
          <View key={f} style={styles.factorChip}>
            <Text style={styles.factorText}>{f}</Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg }}>
        <ConfidenceBadge level={insight.confidence} />
        <Text style={[type.small, { flexShrink: 1, textAlign: 'right' }]}>{insight.sources.join(' · ')}</Text>
      </View>

      <View style={styles.feedbackRow}>
        <Text style={type.small}>Does this ring true?</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Pressable onPress={() => onFeedback?.('up')} style={styles.fbBtn}>
            <Text style={{ fontSize: 16 }}>👍</Text>
          </Pressable>
          <Pressable onPress={() => onFeedback?.('down')} style={styles.fbBtn}>
            <Text style={{ fontSize: 16 }}>👎</Text>
          </Pressable>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  confRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  confText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.inkMuted },
  statTile: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.tile,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniStat: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.tile,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 8 },
  connectCard: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.tile,
    padding: spacing.lg,
  },
  realmCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  realmIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  openLink: { fontFamily: type.h3.fontFamily, fontSize: 14 },
  factorWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  factorChip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  factorText: { fontFamily: type.small.fontFamily, fontSize: 12.5, color: colors.ink },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fbBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
