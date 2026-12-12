import type React from 'react';

import type { WalletStackParamList } from './navigation';
import { ActivityScreen } from './screens/ActivityScreen';
import { AddMoneyScreen } from './screens/AddMoneyScreen';
import { EntryDetailScreen } from './screens/EntryDetailScreen';
import { HoldDetailScreen } from './screens/HoldDetailScreen';
import { OnHoldScreen } from './screens/OnHoldScreen';
import { StatementReadyScreen } from './screens/StatementReadyScreen';
import { StatementScreen } from './screens/StatementScreen';
import { SendAmountScreen } from './screens/send/SendAmountScreen';
import { SendPinScreen } from './screens/send/SendPinScreen';
import { SendRecipientScreen } from './screens/send/SendRecipientScreen';
import { SendResultScreen } from './screens/send/SendResultScreen';
import { WithdrawAmountScreen } from './screens/withdraw/WithdrawAmountScreen';
import { WithdrawPinScreen } from './screens/withdraw/WithdrawPinScreen';
import { WithdrawResultScreen } from './screens/withdraw/WithdrawResultScreen';
import { WithdrawSmsScreen } from './screens/withdraw/WithdrawSmsScreen';

type RouteDef = {
  component: React.ComponentType<any>;
  /** Result screens block swipe-back while money moves; the screen decides the exit. */
  gestureEnabled?: boolean;
};

/** Every wallet route, registered on the root stack by RootNavigator. */
export const walletScreens: Record<keyof WalletStackParamList, RouteDef> = {
  WalletActivity: { component: ActivityScreen },
  WalletEntry: { component: EntryDetailScreen },
  WalletOnHold: { component: OnHoldScreen },
  WalletHold: { component: HoldDetailScreen },
  WalletStatement: { component: StatementScreen },
  WalletStatementReady: { component: StatementReadyScreen },
  WalletAddMoney: { component: AddMoneyScreen },

  SendRecipient: { component: SendRecipientScreen },
  SendAmount: { component: SendAmountScreen },
  SendPin: { component: SendPinScreen },
  SendResult: { component: SendResultScreen, gestureEnabled: false },

  WithdrawAmount: { component: WithdrawAmountScreen },
  WithdrawPin: { component: WithdrawPinScreen },
  WithdrawSms: { component: WithdrawSmsScreen },
  WithdrawResult: { component: WithdrawResultScreen, gestureEnabled: false },
};
