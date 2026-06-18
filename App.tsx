import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme, Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AppStateProvider } from './src/state/AppStateContext';
import RootNavigator from './src/navigation/RootNavigator';
import { MilestoneHost } from './src/components/MilestoneHost';
import { ThemeProvider } from './src/theme/ThemeContext';
import { colors, activeThemeName } from './src/theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Dark is the active theme — base the navigation chrome on it so there's no
// white flash on launch/navigation, and surfaces/text read from our tokens.
const navBase = activeThemeName === 'dark' ? DarkTheme : DefaultTheme;
const navTheme: Theme = {
  ...navBase,
  colors: {
    ...navBase.colors,
    background: colors.canvas,
    card: colors.surface,
    primary: colors.primary,
    text: colors.ink,
    border: colors.border,
  },
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Never hard-hang the whole app on a webfont: proceed once fonts load OR error
  // OR a short grace period elapses (e.g. asset fetch stalls). Missing fonts just
  // fall back to the system typeface — far better than a permanent blank screen.
  const [fontTimedOut, setFontTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFontTimedOut(true), 3000);
    return () => clearTimeout(t);
  }, []);
  const ready = fontsLoaded || !!fontError || fontTimedOut;

  const onReady = useCallback(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppStateProvider>
            <NavigationContainer theme={navTheme} onReady={onReady}>
              <StatusBar style="light" />
              <RootNavigator />
            </NavigationContainer>
            {/* App-wide one-time milestone celebrations (reachable from any screen). */}
            <MilestoneHost />
          </AppStateProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
