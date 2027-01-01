export type AccountTier = 'Tier 1' | 'Tier 2' | 'Tier 3';

export type CheckStatus =
  | 'verified'
  | 'tier1'
  | 'set'
  | 'not_submitted'
  | 'not_started'
  | 'not_required'
  | 'restricted';

export type VerificationStep = {
  id: string;
  label: string;
  status: CheckStatus;
  statusLabel: string;
  action?: 'profile' | 'wallet_setup' | 'support';
  unlocksWallet?: boolean;
};

export type VerificationChecklist = {
  tier: AccountTier;
  steps: VerificationStep[];
};

export type BusinessProfile = {
  owner: string;
  businessType: string;
  town: string;
  cacNumber: string | null;
};

export type SecurityInfo = {
  loginPinHint: string;
  paymentPinHint: string;
  faceIdEnabled: boolean;
  lastSignIn: string;
};

export type Bank = {
  code: string;
  name: string;
};

export type PayoutAccount = {
  bankName: string;
  accountLast4: string;
  accountName: string;
  addedAt: string;
  readyFrom?: string;
};

export type PayoutLookup =
  | { status: 'ready'; accountName: string }
  | { status: 'mismatch'; accountName: string }
  | { status: 'not_found' };

export type SupportContact = {
  id: string;
  title: string;
  description: string;
  icon: 'smartphone' | 'message-square';
  action: 'call' | 'message';
};

export type SupportFaq = {
  id: string;
  question: string;
  answer: string;
};

export type SupportContent = {
  contacts: SupportContact[];
  faqs: SupportFaq[];
};
