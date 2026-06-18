/**
 * Login / Signup (§7.2). Decorative email/password (no real auth this pass).
 *   Sign in            → RETURNING user  (seeds full active realm set)
 *   Continue with Google→ mock (treated as returning)
 *   Create account     → NEW user        (→ Onboarding, empty activatedRealms)
 */
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, spacing, type } from '../../theme/theme';
import { PrimaryButton } from '../../components/ui';
import { useAppState } from '../../state/AppStateContext';
import { RootStackParamList } from '../../navigation/types';

export default function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { startReturningUser, startNewUser } = useAppState();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Display name is cosmetic + on-device only (fix 2) — it pre-fills Profile and
  // is NOT tied to the (decorative) auth above. Both paths seed the same value.
  const signIn = () => {
    startReturningUser(displayName);
    navigation.reset({ index: 0, routes: [{ name: 'Drawer' }] });
  };
  const createAccount = () => {
    startNewUser(displayName);
    navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xxxl }]}>
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mark}>
          <Text style={{ fontSize: 26, color: colors.onAccent }}>✦</Text>
        </LinearGradient>
        <Text style={styles.title}>Welcome to VitaSpark</Text>
        <Text style={styles.subtitle}>Sign in to see how your days connect.</Text>

        <View style={styles.form}>
          <Text style={type.label}>Display name (optional)</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="What should we call you?"
            placeholderTextColor={colors.inkFaint}
            autoCapitalize="words"
            maxLength={40}
          />
          <Text style={[type.label, { marginTop: spacing.lg }]}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.inkFaint}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Text style={[type.label, { marginTop: spacing.lg }]}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.inkFaint}
            secureTextEntry
          />

          <PrimaryButton label="Sign in" onPress={signIn} style={{ marginTop: spacing.xl }} />

          <View style={styles.divRow}>
            <View style={styles.line} />
            <Text style={styles.or}>or</Text>
            <View style={styles.line} />
          </View>

          <Pressable onPress={signIn} style={({ pressed }) => [styles.google, pressed && { opacity: 0.85 }]}>
            <Text style={styles.googleG}>G</Text>
            <Text style={styles.googleText}>Continue with Google</Text>
          </Pressable>

          <Pressable onPress={createAccount} style={styles.createBtn}>
            <Text style={styles.createText}>
              New here? <Text style={{ color: colors.primary, fontFamily: type.h3.fontFamily }}>Create account</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <Text style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        Your data stays on your device. 🔒
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.xl, alignItems: 'center', paddingBottom: spacing.xxxl },
  mark: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  title: { fontFamily: type.h1.fontFamily, fontSize: 24, color: colors.ink },
  subtitle: { fontFamily: type.body.fontFamily, fontSize: 15, color: colors.inkMuted, marginTop: 4, textAlign: 'center' },
  form: { width: '100%', marginTop: spacing.xxl },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    marginTop: 6,
    fontFamily: type.body.fontFamily,
    fontSize: 15,
    color: colors.ink,
  },
  divRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xl },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  or: { fontFamily: type.small.fontFamily, color: colors.inkFaint, fontSize: 13 },
  google: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    minHeight: 52,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  googleG: { fontFamily: type.h1.fontFamily, fontSize: 18, color: colors.googleBlue },
  googleText: { fontFamily: type.h3.fontFamily, fontSize: 15, color: colors.ink },
  createBtn: { alignItems: 'center', marginTop: spacing.xl },
  createText: { fontFamily: type.body.fontFamily, fontSize: 15, color: colors.inkMuted },
  footer: { textAlign: 'center', fontFamily: type.small.fontFamily, fontSize: 13, color: colors.inkMuted },
});
