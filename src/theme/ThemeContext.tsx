/**
 * Theme provider + `useTheme()` hook.
 *
 * This exposes the full theme object (colors, gradients, type, shadow, …) from a
 * single source so components can read tokens via a hook. DARK is the active
 * default for this pass.
 *
 * NOTE on the runtime toggle: nearly all styling in the app is built with
 * `StyleSheet.create` at module load against the active-theme static exports in
 * ./theme. Flipping themes live would require rebuilding every StyleSheet, so the
 * Settings toggle is intentionally left "ready to wire" rather than switched on.
 * The structure here (named themes + provider + persisted preference helper) is
 * what a future live toggle plugs into: change `activeThemeName` in ./theme (or
 * persist a choice and select `themes[name]`) and the whole app follows.
 */
import React, { createContext, useContext } from 'react';
import { Theme, ThemeName, themes, activeThemeName } from './theme';

const ThemeContext = createContext<Theme>(themes[activeThemeName]);

export function ThemeProvider({
  name = activeThemeName,
  children,
}: {
  name?: ThemeName;
  children: React.ReactNode;
}) {
  return <ThemeContext.Provider value={themes[name]}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
