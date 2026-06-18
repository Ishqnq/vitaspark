/**
 * Root stack. Splash → Auth → Onboarding → Main(Drawer), plus the modal-ish
 * Settings / Privacy / Profile stack and the Realm detail route.
 *
 * Flow gating is imperative (screens call navigation.reset) so every
 * destination stays freely reachable with working back-navigation (§5).
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, motion } from '../theme/theme';
import { RootStackParamList } from './types';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import MainNavigator from './MainNavigator';
import SettingsScreen from '../screens/settings/SettingsScreen';
import PrivacyCenterScreen from '../screens/settings/PrivacyCenterScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import RealmDetailScreen from '../screens/realms/RealmDetailScreen';
import RewardsScreen from '../screens/rewards/RewardsScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import ReportPreviewScreen from '../screens/reports/ReportPreviewScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: motion.base,
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="Auth" component={LoginScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Drawer" component={MainNavigator} options={{ animation: 'fade' }} />
      <Stack.Screen name="Realm" component={RealmDetailScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="PrivacyCenter" component={PrivacyCenterScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Rewards" component={RewardsScreen} />
      <Stack.Screen name="Reports" component={ReportsScreen} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
    </Stack.Navigator>
  );
}
