import type React from 'react';

import type { SettingsStackParamList } from './navigation';
import { AccountVerificationScreen } from './screens/AccountVerificationScreen';
import { BusinessProfileScreen } from './screens/BusinessProfileScreen';
import { ChangeLoginPinCurrentScreen } from './screens/ChangeLoginPinCurrentScreen';
import { ChangeLoginPinNewScreen } from './screens/ChangeLoginPinNewScreen';
import { ChangePaymentPinCurrentScreen } from './screens/ChangePaymentPinCurrentScreen';
import { ChangePaymentPinNewScreen } from './screens/ChangePaymentPinNewScreen';
import { ChooseBankScreen } from './screens/ChooseBankScreen';
import { HelpSupportScreen } from './screens/HelpSupportScreen';
import { NewPayoutAccountScreen } from './screens/NewPayoutAccountScreen';
import { PayoutAccountScreen } from './screens/PayoutAccountScreen';
import { PayoutConfirmScreen } from './screens/PayoutConfirmScreen';
import { PayoutPinScreen } from './screens/PayoutPinScreen';
import { PayoutSavedScreen } from './screens/PayoutSavedScreen';
import { PayoutSmsScreen } from './screens/PayoutSmsScreen';
import { SecurityScreen } from './screens/SecurityScreen';

type RouteDef = {
  component: React.ComponentType<any>;
  gestureEnabled?: boolean;
};

export const settingsScreens: Record<keyof SettingsStackParamList, RouteDef> = {
  AccountVerification: { component: AccountVerificationScreen },
  BusinessProfile: { component: BusinessProfileScreen },
  Security: { component: SecurityScreen },
  HelpSupport: { component: HelpSupportScreen },

  ChangeLoginPinCurrent: { component: ChangeLoginPinCurrentScreen },
  ChangeLoginPinNew: { component: ChangeLoginPinNewScreen },
  ChangePaymentPinCurrent: { component: ChangePaymentPinCurrentScreen },
  ChangePaymentPinNew: { component: ChangePaymentPinNewScreen },

  PayoutAccount: { component: PayoutAccountScreen },
  NewPayoutAccount: { component: NewPayoutAccountScreen },
  ChooseBank: { component: ChooseBankScreen },
  PayoutConfirm: { component: PayoutConfirmScreen },
  PayoutSms: { component: PayoutSmsScreen },
  PayoutPin: { component: PayoutPinScreen },
  PayoutSaved: { component: PayoutSavedScreen, gestureEnabled: false },
};
