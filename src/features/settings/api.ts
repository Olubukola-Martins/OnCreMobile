import { MOCK_PIN } from '@/features/wallet/mocks';
import { settingsDev } from './devScenario';
import {
  MOCK_BANKS,
  MOCK_PAYOUT,
  MOCK_PAYOUT_MATCH_NAME,
  MOCK_PAYOUT_MISMATCH_NAME,
  MOCK_PAYOUT_MISMATCH_NUMBER,
  MOCK_PAYOUT_NOT_FOUND_NUMBER,
  MOCK_PROFILE,
  MOCK_SECURITY,
  MOCK_SUPPORT,
  MOCK_VERIFICATION,
} from './mocks';
import type {
  Bank,
  BusinessProfile,
  PayoutAccount,
  PayoutLookup,
  SecurityInfo,
  SupportContent,
  VerificationChecklist,
} from './types';

const delay = (ms = 500) => new Promise<void>(resolve => setTimeout(resolve, ms));

export async function fetchVerification(): Promise<VerificationChecklist> {
  await delay(400);
  return MOCK_VERIFICATION;
}

export async function fetchBusinessProfile(): Promise<BusinessProfile> {
  await delay(400);
  return { ...MOCK_PROFILE };
}

export async function fetchSecurityInfo(): Promise<SecurityInfo> {
  await delay(300);
  return { ...MOCK_SECURITY };
}

export async function fetchSupport(): Promise<SupportContent> {
  await delay(350);
  return MOCK_SUPPORT;
}

export async function fetchBanks(): Promise<Bank[]> {
  await delay(300);
  return MOCK_BANKS;
}

export async function fetchPayoutAccount(): Promise<PayoutAccount> {
  await delay(300);
  return { ...MOCK_PAYOUT };
}

export async function saveBusinessProfile(patch: Partial<BusinessProfile>): Promise<BusinessProfile> {
  await delay(700);
  return { ...MOCK_PROFILE, ...patch };
}

export async function setFaceId(enabled: boolean): Promise<{ faceIdEnabled: boolean }> {
  await delay(300);
  return { faceIdEnabled: enabled };
}

export async function verifyLoginPin(pin: string): Promise<{ ok: boolean }> {
  await delay(400);
  return { ok: pin === '123456' };
}

export async function verifyPaymentPin(pin: string): Promise<{ ok: boolean }> {
  await delay(400);
  return { ok: pin === MOCK_PIN };
}

export async function changeLoginPin(_newPin: string): Promise<void> {
  await delay(600);
}

export async function changePaymentPin(_newPin: string): Promise<void> {
  await delay(600);
}

export async function lookupPayoutAccount(accountNumber: string): Promise<PayoutLookup> {
  await delay(700);
  switch (settingsDev().payoutLookup) {
    case 'not_found':
      return { status: 'not_found' };
    case 'mismatch':
      return { status: 'mismatch', accountName: MOCK_PAYOUT_MISMATCH_NAME };
    default:
      if (accountNumber === MOCK_PAYOUT_NOT_FOUND_NUMBER) {
        return { status: 'not_found' };
      }
      if (accountNumber === MOCK_PAYOUT_MISMATCH_NUMBER) {
        return { status: 'mismatch', accountName: MOCK_PAYOUT_MISMATCH_NAME };
      }
      return { status: 'ready', accountName: MOCK_PAYOUT_MATCH_NAME };
  }
}

export async function verifyPayoutSms(code: string): Promise<boolean> {
  await delay(500);
  return code === '481920';
}

export async function resendPayoutSms(): Promise<void> {
  await delay(400);
}

export type SavePayoutRequest = { bankCode: string; bankName: string; accountNumber: string; accountName?: string };

export async function savePayoutAccount(req: SavePayoutRequest): Promise<PayoutAccount> {
  await delay(900);
  return {
    bankName: req.bankName,
    accountLast4: req.accountNumber.slice(-4),
    accountName: req.accountName ?? MOCK_PAYOUT_MATCH_NAME,
    addedAt: new Date().toISOString(),
    readyFrom: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
}
