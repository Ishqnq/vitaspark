/**
 * Bottom nav — EXACTLY THREE tabs (§5): Dashboard · Today · Insights.
 * (Ask was merged into Insights; Profile is NOT a tab — it lives in Settings.)
 */
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, font, shadow, type } from '../theme/theme';
import { TabParamList } from './types';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import TodayScreen from '../screens/today/TodayScreen';
import InsightsScreen from '../screens/insights/InsightsScreen';

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<keyof TabParamList, string> = {
  Dashboard: '◫',
  Today: '◉',
  Insights: '✦',
};

function TabIcon({ name, focused }: { name: keyof TabParamList; focused: boolean }) {
  return (
    <View style={styles.tabItem}>
      <Text style={[styles.icon, { color: focused ? colors.primary : colors.inkFaint }]}>{ICONS[name]}</Text>
      <Text style={[styles.label, { color: focused ? colors.primary : colors.inkFaint }]}>{name}</Text>
    </View>
  );
}

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name as keyof TabParamList} focused={focused} />,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: Platform.OS === 'ios' ? 84 : 68,
    paddingTop: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.soft,
  },
  tabItem: { alignItems: 'center', justifyContent: 'center', width: 80, gap: 3 },
  icon: { fontSize: 20 },
  label: { fontFamily: font.semibold, fontSize: 11 },
});
