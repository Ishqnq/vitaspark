/**
 * VitaSpark design system — centralized, MULTI-THEME tokens.
 *
 * This is the SINGLE source of color in the app. Every screen/component reads
 * tokens from here (via the named `colors` / `gradients` / `type` exports, or the
 * `useTheme()` hook in ./ThemeContext) — there are NO hardcoded colors anywhere
 * else.
 *
 * Two named themes live here:
 *   - `light` — the original soft off-white palette (preserved, not deleted).
 *   - `dark`  — soft-dark canvas with restrained cyan + magenta neon accents.
 *
 * DARK IS THE ACTIVE/DEFAULT THEME for this pass. The static exports below
 * (`colors`, `gradients`, `shadow`, `type`) are bound to the active theme so the
 * existing `import { colors } from '../theme/theme'` call-sites re-skin in one
 * place. The `themes` map + `ThemeProvider`/`useTheme` expose the full structure
 * so a runtime light/dark toggle can be wired later (see ./ThemeContext).
 *
 * Principles unchanged: color is identity/accent, NEVER judgment. Strong/red
 * status color is allowed ONLY in the Environmental (AQI) realm. Neon is reserved
 * for reward/identity "pops" (sparks, level, streak, CTAs) — never body text,
 * never large fills, never alarm.
 */

// ─────────────────────────── LIGHT (preserved) ───────────────────────────
const lightColors = {
  // Canvas — soft tinted off-white / pale indigo-gray (not pure white)
  canvas: '#F1F3FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F8FC',
  elevated: '#FFFFFF',

  // Brand
  primary: '#4F46E5', // deep indigo
  primaryDeep: '#312E81',
  primarySoft: '#EEF0FF',

  // Neon identity (light placeholders so tokens resolve in both themes)
  neonCyan: '#4F46E5',
  neonMagenta: '#DB2777',

  // Positive / accent
  emerald: '#10B981',
  emeraldSoft: '#E7F8F1',

  // Ink / text
  ink: '#15162B',
  inkMuted: '#6B7280',
  inkFaint: '#9AA1B2',
  inkDisabled: '#9AA1B2',

  // Lines
  border: '#E8EAF2',

  // Per-metric accents (identity, not judgment)
  steps: '#4F46E5', // indigo
  heart: '#F4789A', // soft rose/coral (decorative, NOT alarm)
  sleep: '#8B7BE8', // violet
  calories: '#F0A23B', // amber
  screen: '#4F46E5', // indigo
  catEntertainment: '#4F46E5', // indigo
  catSocial: '#10B981', // emerald
  catProductivity: '#9AA1B2', // neutral gray

  // AQI scale — the ONLY place strong/red status colors live (§3.5, §8).
  // Each has a `*Deep` companion = the darker end of the hero gradient.
  aqiGood: '#10B981',
  aqiModerate: '#F0C23B',
  aqiSensitive: '#F0883B',
  aqiUnhealthy: '#E5484D',
  aqiVeryUnhealthy: '#A347C9',
  aqiHazardous: '#8E2A3B',
  aqiGoodDeep: '#0E9E72',
  aqiModerateDeep: '#D9A82C',
  aqiSensitiveDeep: '#D9742C',
  aqiUnhealthyDeep: '#C13339',
  aqiVeryUnhealthyDeep: '#8A37A8',
  aqiHazardousDeep: '#6E1E2C',

  // Text-on-fill / overlay semantics
  onAccent: '#FFFFFF', // text on a saturated accent fill / CTA
  onHero: '#FFFFFF', // text on a colored hero/panel
  onHeroDim: 'rgba(255,255,255,0.9)',
  heroChipBg: 'rgba(255,255,255,0.16)',

  // Destructive affordance (a button, not a wellness judgment)
  danger: '#E5484D',
  dangerSoft: '#FDECEC',
  dangerBorder: '#F5C2C2',

  // Misc
  googleBlue: '#4285F4',
  white: '#FFFFFF',
  black: '#000000',
  scrim: 'rgba(21, 22, 43, 0.45)',
};

// ─────────────────────────── DARK (active default) ───────────────────────────
// Exact tokens (kept consistent for parity with the web demo).
const darkColors: typeof lightColors = {
  // Canvas — deep ink with a faint indigo undertone (NEVER pure black)
  canvas: '#0D0D14',
  surface: '#16161F', // card surface
  surfaceMuted: '#1E1E2A', // elevated / pressed surface
  elevated: '#1E1E2A',

  // Brand — neon cyan is the primary accent
  primary: '#2DE2E6',
  primaryDeep: '#7FF0F2', // light-cyan accent TEXT on dark surfaces
  primarySoft: 'rgba(45,226,230,0.12)', // dark cyan-tinted chip/badge fill

  // Neon identity
  neonCyan: '#2DE2E6',
  neonMagenta: '#FF3DCB',

  // Positive / accent (a calm green for "earned/done", brightened for dark)
  emerald: '#34E0A1',
  emeraldSoft: 'rgba(52,224,161,0.12)',

  // Ink / text — soft off-white, never pure #FFFFFF
  ink: '#ECECF4', // primary
  inkMuted: '#9A9AB0', // secondary
  inkFaint: '#6E6E84', // tertiary / labels (legible on cards)
  inkDisabled: '#5A5A6E',

  // Hairline / border
  border: '#2A2A38',

  // Per-metric accents (identity, not judgment) — tuned to read on dark
  steps: '#2DE2E6',
  heart: '#FF7DA8',
  sleep: '#A99CFF',
  calories: '#FFB454',
  screen: '#2DE2E6',
  catEntertainment: '#2DE2E6',
  catSocial: '#34E0A1',
  catProductivity: '#9A9AB0',

  // AQI scale — the ONLY strong/red status colors, tuned for dark legibility
  aqiGood: '#22C58B',
  aqiModerate: '#F0C23B',
  aqiSensitive: '#F0883B',
  aqiUnhealthy: '#FF5A5F',
  aqiVeryUnhealthy: '#C264E0',
  aqiHazardous: '#C0334A',
  aqiGoodDeep: '#179E73',
  aqiModerateDeep: '#D9A82C',
  aqiSensitiveDeep: '#D9742C',
  aqiUnhealthyDeep: '#D43B45',
  aqiVeryUnhealthyDeep: '#9A45BC',
  aqiHazardousDeep: '#8E2638',

  // Text-on-fill / overlay semantics
  onAccent: '#08131A', // DARK text on bright neon fills/CTAs (high contrast)
  onHero: '#ECECF4', // off-white text on a dark hero/panel
  onHeroDim: 'rgba(236,236,244,0.78)',
  heroChipBg: 'rgba(236,236,244,0.14)',

  // Destructive affordance (preserved red — a button, not a wellness judgment)
  danger: '#FF5A5F',
  dangerSoft: 'rgba(255,90,95,0.12)',
  dangerBorder: 'rgba(255,90,95,0.32)',

  // Misc
  googleBlue: '#5B8DEF',
  white: '#FFFFFF',
  black: '#000000',
  scrim: 'rgba(0, 0, 0, 0.62)',
};

export type ThemeColors = typeof lightColors;
export type ThemeName = 'light' | 'dark';

export const palettes: Record<ThemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

// ─────────────────────────── Gradients (per theme) ───────────────────────────
export interface GradientSet {
  hero: readonly [string, string];
  heroAccent: readonly [string, string];
  heroSurface: readonly [string, string];
  splash: readonly [string, string, string];
  avatar: readonly [string, string];
}

const lightGradients: GradientSet = {
  hero: ['#4F46E5', '#312E81'] as const, // focal accent fill (buttons, spark)
  heroAccent: ['#4F46E5', '#10B981'] as const,
  heroSurface: ['#4F46E5', '#312E81'] as const, // large header panels
  splash: ['#F1F3FA', '#EEF0FF', '#E7F8F1'] as const,
  avatar: ['#4F46E5', '#10B981'] as const,
};

const darkGradients: GradientSet = {
  // Focal cyan→magenta accent (buttons, spark balance, level bar). Use DARK text
  // (colors.onAccent) on top — these ends are bright.
  hero: ['#2DE2E6', '#FF3DCB'] as const,
  heroAccent: ['#2DE2E6', '#FF3DCB'] as const,
  // Large header panels stay CALM and dark (off-white text reads cleanly) — a
  // bright neon fill behind a whole panel would read arcade-loud.
  heroSurface: ['#13212B', '#241430'] as const,
  splash: ['#0D0D14', '#121022', '#0D0D14'] as const,
  avatar: ['#2DE2E6', '#FF3DCB'] as const,
};

export const gradientPalettes: Record<ThemeName, GradientSet> = {
  light: lightGradients,
  dark: darkGradients,
};

// ─────────────────────────── Elevation / shadow ───────────────────────────
// On dark, drop shadows are nearly invisible — surfaces separate via the
// elevation tint (surface vs canvas) + a 1px border. These remain for iOS depth
// and the colored `glow()` focal halos.
const lightShadow = {
  card: { shadowColor: '#312E81', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.07, shadowRadius: 24, elevation: 3 },
  soft: { shadowColor: '#312E81', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
};

const darkShadow = {
  card: { shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 20, elevation: 6 },
  soft: { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 3 },
};

export const shadowPalettes: Record<ThemeName, typeof lightShadow> = {
  light: lightShadow,
  dark: darkShadow,
};

/**
 * Reusable neon glow. Colored shadows are unreliable on Android (only render
 * with elevation on API 28+, not at all below), so focal elements that use this
 * ALSO carry a low-opacity accent border as a graceful fallback — the element
 * still reads as "lit" if the shadow doesn't render. See SparkBalance / LevelCard.
 */
export function glow(color: string, radius = 16, opacity = 0.55) {
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation: 8,
  };
}

// ─────────────────────────── Non-color tokens ───────────────────────────
export const radii = { card: 22, button: 16, tile: 18, pill: 999, sheet: 28 };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 };

export const font = {
  // Plus Jakarta Sans (fallback Inter / system).
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

/** Typography is color-bound; build it from a palette so each theme is correct. */
function buildType(c: ThemeColors) {
  return {
    display: { fontFamily: font.extrabold, fontSize: 30, lineHeight: 36, color: c.ink },
    h1: { fontFamily: font.bold, fontSize: 24, lineHeight: 30, color: c.ink },
    h2: { fontFamily: font.bold, fontSize: 19, lineHeight: 25, color: c.ink },
    h3: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22, color: c.ink },
    body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: c.ink },
    bodyMuted: { fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: c.inkMuted },
    small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: c.inkMuted },
    label: {
      fontFamily: font.semibold,
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 1.1,
      textTransform: 'uppercase' as const,
      color: c.inkFaint,
    },
    stat: { fontFamily: font.extrabold, fontSize: 28, lineHeight: 32, color: c.ink },
    statBig: { fontFamily: font.extrabold, fontSize: 34, lineHeight: 38, color: c.ink },
  };
}

export const motion = { fast: 200, base: 280, slow: 350 };

// ─────────────────────────── Theme assembly ───────────────────────────
export interface Theme {
  name: ThemeName;
  colors: ThemeColors;
  gradients: GradientSet;
  shadow: typeof lightShadow;
  radii: typeof radii;
  spacing: typeof spacing;
  font: typeof font;
  type: ReturnType<typeof buildType>;
  motion: typeof motion;
}

export function buildTheme(name: ThemeName): Theme {
  return {
    name,
    colors: palettes[name],
    gradients: gradientPalettes[name],
    shadow: shadowPalettes[name],
    radii,
    spacing,
    font,
    type: buildType(palettes[name]),
    motion,
  };
}

export const themes: Record<ThemeName, Theme> = {
  light: buildTheme('light'),
  dark: buildTheme('dark'),
};

/** DARK is the active/default theme for this pass. */
export const activeThemeName: ThemeName = 'dark';
const active = themes[activeThemeName];

// Active-theme bindings for the existing static `import { colors } from ...`
// call-sites (the whole app re-skins through these).
export const colors = active.colors;
export const gradients = active.gradients;
export const shadow = active.shadow;
export const type = active.type;
