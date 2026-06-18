/** Drawer wrapping the bottom tabs. Custom content = Sidebar (§5). */
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { colors } from '../theme/theme';
import { Sidebar } from './Sidebar';
import BottomTabs from './BottomTabs';

const Drawer = createDrawerNavigator();

export default function MainNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: { width: 300, backgroundColor: colors.surface },
        sceneStyle: { backgroundColor: colors.canvas },
        overlayColor: colors.scrim,
        swipeEdgeWidth: 80,
      }}
    >
      <Drawer.Screen name="Tabs" component={BottomTabs} />
    </Drawer.Navigator>
  );
}
