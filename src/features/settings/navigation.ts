export type SettingsStackParamList = {
  AccountVerification: undefined;
  BusinessProfile: undefined;
  Security: undefined;
  HelpSupport: undefined;

  ChangeLoginPinCurrent: undefined;
  ChangeLoginPinNew: undefined;
  ChangePaymentPinCurrent: undefined;
  ChangePaymentPinNew: undefined;

  PayoutAccount: undefined;
  NewPayoutAccount: { bankCode?: string; bankName?: string } | undefined;
  ChooseBank: { selectedCode?: string } | undefined;
  PayoutConfirm: { bankCode: string; bankName: string; accountNumber: string; accountName?: string };
  PayoutSms: { bankCode: string; bankName: string; accountNumber: string; accountName?: string };
  PayoutPin: { bankCode: string; bankName: string; accountNumber: string; accountName?: string };
  PayoutSaved: { bankCode: string; bankName: string; accountNumber: string };
};
