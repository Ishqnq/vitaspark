/**
 * Environmental realm detail (§7.9). Local AQI + weather.
 * This is the ONLY place a strong color scale / red is allowed (§3.5, §8) —
 * everywhere else color is identity, never judgment. Note stays non-alarmist.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, spacing, type } from '../../theme/theme';
import { Card, SectionLabel } from '../../components/ui';
import { HowThisConnects } from '../../components/domain';
import { BarSeries } from '../../components/charts';
import { environmental } from '../../data/mockData';

/** AQI → color. The single sanctioned use of a strong status scale. */
function aqiColor(aqi: number): [string, string] {
  if (aqi <= 50) return [colors.aqiGood, colors.aqiGoodDeep];
  if (aqi <= 100) return [colors.aqiModerate, colors.aqiModerateDeep];
  if (aqi <= 150) return [colors.aqiSensitive, colors.aqiSensitiveDeep];
  if (aqi <= 200) return [colors.aqiUnhealthy, colors.aqiUnhealthyDeep];
  if (aqi <= 300) return [colors.aqiVeryUnhealthy, colors.aqiVeryUnhealthyDeep];
  return [colors.aqiHazardous, colors.aqiHazardousDeep];
}

export default function EnvironmentalDetail() {
  const e = environmental;
  const [c1, c2] = aqiColor(e.aqi);

  return (
    <>
      {/* AQI hero — strong color sanctioned here only */}
      <LinearGradient colors={[c1, c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={styles.heroLabel}>{e.city} · Air quality</Text>
            <Text style={styles.heroAqi}>{e.aqi}</Text>
            <Text style={styles.heroCat}>{e.aqiCategory}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.temp}>{e.temperatureC}°</Text>
            <Text style={styles.cond}>{e.condition}</Text>
          </View>
        </View>
        <View style={styles.weatherRow}>
          <Text style={styles.weatherChip}>💧 {e.humidity}% humidity</Text>
          <Text style={styles.weatherChip}>🌬 {e.wind}</Text>
        </View>
      </LinearGradient>

      {/* Gentle, non-alarmist note */}
      <View style={[styles.note, { borderColor: c1 }]}>
        <Text style={{ fontSize: 18 }}>🍃</Text>
        <Text style={[type.body, { flex: 1 }]}>{e.gentleNote}</Text>
      </View>

      {/* AQI trend */}
      <Card>
        <SectionLabel>AQI · last 7 days</SectionLabel>
        <BarSeries data={e.aqiSeries} color={c1} width={280} height={64} highlightLast />
        <Text style={[type.small, { marginTop: spacing.sm }]}>Today {e.aqi} · the only realm we colour by status.</Text>
      </Card>

      <HowThisConnects text={e.howThisConnects} />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radii.card, padding: spacing.xl },
  heroLabel: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.onHeroDim },
  heroAqi: { fontFamily: type.display.fontFamily, fontSize: 52, lineHeight: 56, color: colors.white },
  heroCat: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.white },
  temp: { fontFamily: type.display.fontFamily, fontSize: 40, color: colors.white },
  cond: { fontFamily: type.small.fontFamily, fontSize: 13, color: colors.onHeroDim },
  weatherRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  weatherChip: {
    fontFamily: type.small.fontFamily,
    fontSize: 13,
    color: colors.white,
    backgroundColor: colors.heroChipBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.tile,
    padding: spacing.lg,
    borderLeftWidth: 4,
  },
});
