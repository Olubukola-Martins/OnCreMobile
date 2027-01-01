import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '@/features/home';
import { notificationScreens } from '@/features/notifications';
import { MoreScreen, settingsScreens } from '@/features/settings';
import { WalletScreen, walletScreens } from '@/features/wallet';
import { makePlaceholderScreen } from './PlaceholderScreen';
import { TabBar } from './TabBar';
import type { RootStackParamList, RootTabParamList } from './types';

export type { RootStackParamList, RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const RecoveryScreen = makePlaceholderScreen('Recovery', 'loader');
const CreditScreen = makePlaceholderScreen('Credit', 'store');

function Tabs() {
  return (
    <Tab.Navigator tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Recovery" component={RecoveryScreen} />
      <Tab.Screen name="Credit" component={CreditScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}

/**
 * Root stack: tabs at the bottom, full-screen flows pushed on top so the tab
 * bar is hidden inside them (Activity, Send, Withdraw, Notifications …).
 */
export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      {(Object.keys(walletScreens) as (keyof typeof walletScreens)[]).map(name => {
        const def = walletScreens[name];
        return (
          <Stack.Screen
            key={name}
            name={name}
            component={def.component}
            options={{ gestureEnabled: def.gestureEnabled ?? true }}
          />
        );
      })}
      {(Object.keys(notificationScreens) as (keyof typeof notificationScreens)[]).map(name => {
        const def = notificationScreens[name];
        return (
          <Stack.Screen
            key={name}
            name={name}
            component={def.component}
            options={{ gestureEnabled: def.gestureEnabled ?? true }}
          />
        );
      })}
      {(Object.keys(settingsScreens) as (keyof typeof settingsScreens)[]).map(name => {
        const def = settingsScreens[name];
        return (
          <Stack.Screen
            key={name}
            name={name}
            component={def.component}
            options={{ gestureEnabled: def.gestureEnabled ?? true }}
          />
        );
      })}
    </Stack.Navigator>
  );
}
