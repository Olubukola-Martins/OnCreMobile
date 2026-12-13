import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import type { WalletStackParamList } from '@/features/wallet/navigation';

export type RootTabParamList = {
  Home: undefined;
  Wallet: undefined;
  Recovery: undefined;
  Credit: undefined;
  More: undefined;
};

/**
 * Root stack: the tab shell plus full-screen flows that hide the tab bar.
 * Feature stacks contribute their routes via their own param lists.
 */
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<RootTabParamList> | undefined;
} & WalletStackParamList;

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
export type RootStackNavigation = NativeStackNavigationProp<RootStackParamList>;
