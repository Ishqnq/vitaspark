/**
 * Lightweight mock charts built on react-native-svg (no heavy chart lib).
 * These visualise the user's OWN series only — never a composite score.
 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/theme';

function buildLinePath(values: number[], w: number, h: number, pad = 4) {
  if (values.length === 0) return { line: '', area: '' };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = (w - pad * 2) / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (h - pad * 2) * (1 - (v - min) / range);
    return [x, y] as const;
  });
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;
  return { line, area };
}

export function Sparkline({
  data,
  color = colors.primary,
  width = 120,
  height = 44,
  fill = true,
}: {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  fill?: boolean;
}) {
  const id = React.useId();
  const { line, area } = buildLinePath(data, width, height);
  if (!line) return <View style={{ width, height }} />;
  return (
    <Svg width={width} height={height}>
      <Defs>
        <SvgGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.22} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </SvgGradient>
      </Defs>
      {fill && <Path d={area} fill={`url(#g${id})`} />}
      <Path d={line} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function BarSeries({
  data,
  color = colors.primary,
  width = 200,
  height = 60,
  highlightLast = true,
}: {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  highlightLast?: boolean;
}) {
  const max = Math.max(...data, 1);
  const gap = 6;
  const barW = (width - gap * (data.length - 1)) / data.length;
  return (
    <Svg width={width} height={height}>
      {data.map((v, i) => {
        const h = Math.max(3, (v / max) * (height - 4));
        const x = i * (barW + gap);
        const y = height - h;
        const isLast = i === data.length - 1;
        return (
          <Rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={h}
            rx={4}
            fill={color}
            opacity={highlightLast ? (isLast ? 1 : 0.32) : 0.7}
          />
        );
      })}
    </Svg>
  );
}

/**
 * Goal ring — progress against the USER'S OWN goal only (§7). Neutral colors.
 * Never used as a wellbeing score, never red (except nothing here is AQI).
 */
export function GoalRing({
  progress,
  color = colors.primary,
  size = 120,
  stroke = 12,
  children,
}: {
  progress: number; // 0..1+
  color?: string;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(progress, 0), 1);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}

/** Horizontal stacked bar for category breakdowns (Digital). */
export function StackedBar({
  segments,
  width = 300,
  height = 14,
}: {
  segments: { value: number; color: string }[];
  width?: number;
  height?: number;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let x = 0;
  return (
    <Svg width={width} height={height}>
      {segments.map((seg, i) => {
        const w = (seg.value / total) * width;
        const rect = (
          <Rect key={i} x={x} y={0} width={Math.max(w - 2, 0)} height={height} rx={height / 2} fill={seg.color} />
        );
        x += w;
        return rect;
      })}
    </Svg>
  );
}
