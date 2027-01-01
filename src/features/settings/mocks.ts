import type {
  Bank,
  BusinessProfile,
  PayoutAccount,
  SecurityInfo,
  SupportContent,
  VerificationChecklist,
} from './types';

export const MOCK_OWNER_PHONE_SHORT = '0803 ••• 4521';

export const MOCK_VERIFICATION: VerificationChecklist = {
  tier: 'Tier 1',
  steps: [
    { id: 'tier', label: 'Account tier', status: 'tier1', statusLabel: 'Tier 1' },
    { id: 'phone', label: 'Phone number', status: 'verified', statusLabel: 'Verified' },
    {
      id: 'login_pin',
      label: 'Login PIN',
      status: 'set',
      statusLabel: 'Set',
      action: 'profile',
    },
    {
      id: 'bvn',
      label: 'BVN',
      status: 'not_submitted',
      statusLabel: 'Not submitted',
      action: 'wallet_setup',
      unlocksWallet: true,
    },
    {
      id: 'bvn_phone_code',
      label: 'BVN phone code',
      status: 'not_started',
      statusLabel: 'Not started',
      action: 'wallet_setup',
      unlocksWallet: true,
    },
    { id: 'selfie', label: 'Selfie check', status: 'not_required', statusLabel: 'Not required' },
    {
      id: 'wallet',
      label: 'Wallet',
      status: 'restricted',
      statusLabel: 'Restricted',
      action: 'wallet_setup',
      unlocksWallet: true,
    },
  ],
};

export const MOCK_PROFILE: BusinessProfile = {
  owner: 'Mama Amaka Provisions',
  businessType: 'Wholesale: food and drinks',
  town: 'Lagos',
  cacNumber: 'RC 1234567',
};

export const MOCK_SECURITY: SecurityInfo = {
  loginPinHint: '6 digits, for signing in',
  paymentPinHint: '4 digits, for money actions',
  faceIdEnabled: true,
  lastSignIn: 'This phone · Today, 8:58 AM · Lagos',
};

export const MOCK_BANKS: Bank[] = [
  { code: '044', name: 'Access Bank' },
  { code: '050', name: 'Ecobank' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '011', name: 'First Bank' },
  { code: '058', name: 'GTBank' },
  { code: '50211', name: 'Kuda' },
  { code: '50515', name: 'Moniepoint' },
  { code: '999992', name: 'OPay' },
  { code: '999991', name: 'Palmpay' },
  { code: '033', name: 'UBA' },
  { code: '057', name: 'Zenith Bank' },
];

export const MOCK_PAYOUT: PayoutAccount = {
  bankName: 'GTBank',
  accountLast4: '4821',
  accountName: 'Mama Amaka Provisions',
  addedAt: new Date(2026, 9, 2).toISOString(),
};

export const MOCK_PAYOUT_READY_FROM = '2026-11-15T09:44:00';

export const MOCK_PAYOUT_MATCH_NAME = 'MAMA AMAKA PROVISIONS';
export const MOCK_PAYOUT_MISMATCH_NUMBER = '0697654321';
export const MOCK_PAYOUT_MISMATCH_NAME = 'AMAKA OKONKWO';
export const MOCK_PAYOUT_NOT_FOUND_NUMBER = '0691234576';

export const MOCK_OWNER_PHONE_MASKED = '0803 •••• 4521';

export const MOCK_SUPPORT: SupportContent = {
  contacts: [
    {
      id: 'call',
      title: 'Call us',
      description: 'Mon to Sat, 8 AM to 6 PM',
      icon: 'smartphone',
      action: 'call',
    },
    {
      id: 'message',
      title: 'Send us a message',
      description: 'We reply within one working day',
      icon: 'message-square',
      action: 'message',
    },
  ],
  faqs: [
    {
      id: 'recover',
      question: 'How does OnCRE recover a debt?',
      answer:
        'We chase the debtor for you, keep a record of every step, and pay the money into your wallet as it comes in. You can follow each case from the Home tab.',
    },
    {
      id: 'withdraw',
      question: 'When can I withdraw my money?',
      answer:
        'Any money that is not on hold can be withdrawn to your payout account. Withdrawals usually reach your bank within a few minutes.',
    },
    {
      id: 'protection',
      question: 'What does Trade Protection cover?',
      answer:
        'Trade Protection holds a payment while a debtor disputes it, so neither side loses money before we finish checking. The money stays in your wallet but cannot be withdrawn until it clears.',
    },
    {
      id: 'hold',
      question: 'Why is some of my money held?',
      answer:
        'Money is held when a debtor disputes a payment, when a transfer cannot be matched to a case, or when someone overpays. Open the hold from your Wallet to see why.',
    },
  ],
};
