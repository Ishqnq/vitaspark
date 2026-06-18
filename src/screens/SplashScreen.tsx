/** Splash (§7.1): soft light gradient, animated wordmark, ~2s → Login (or
 * straight to the app if a returning session is already persisted). */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, gradients, type } from '../theme/theme';
import { useAppState } from '../state/AppStateContext';
import { RootStackParamList } from '../navigation/types';

export default function SplashScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { hydrated, user, hasOnboarded } = useAppState();
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      if (user && hasOnboarded) {
        navigation.reset({ index: 0, routes: [{ name: 'Drawer' }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      }
    }, 2000);
    return () => clearTimeout(t);
  }, [hydrated, user, hasOnboarded, navigation]);

  return (
    <LinearGradient colors={gradients.splash} style={styles.root}>
      <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }], alignItems: 'center' }}>
        <View style={styles.spark}>
          <Text style={{ fontSize: 30 }}>✦</Text>
        </View>
        <Text style={styles.wordmark}>VitaSpark</Text>
        <Text style={styles.sub}>See how it all connects</Text>
      </Animated.View>
      <Animated.Text style={[styles.footer, { opacity: fade }]}>🔒 On-device · private by design</Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spark: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: colors.primaryDeep,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  wordmark: { fontFamily: type.display.fontFamily, fontSize: 36, color: colors.primaryDeep },
  sub: { fontFamily: type.body.fontFamily, fontSize: 15, color: colors.inkMuted, marginTop: 4 },
  footer: { position: 'absolute', bottom: 48, fontFamily: type.small.fontFamily, fontSize: 13, color: colors.inkMuted },
});
