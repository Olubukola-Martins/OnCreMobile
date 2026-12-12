import React from 'react';

import { DetailList, type DetailItem } from '@/components';
import type { PagaAccount } from '../types';

export type AccountDetailsListProps = {
  /** Null while the wallet is pending — the number shows as "Ready soon". */
  account: PagaAccount | null;
  /** Fallback account name when there is no account yet (from KYC). */
  businessName?: string;
  /** Extra rows (e.g. Fee on Add money). */
  extra?: DetailItem[];
};

/** Account number / Bank / Account name rows — sheet (5.7) and Add money (5.17/5.19). */
export function AccountDetailsList({ account, businessName, extra = [] }: AccountDetailsListProps) {
  return (
    <DetailList
      items={[
        account
          ? { label: 'Account number', value: account.accountNumber }
          : { label: 'Account number', value: 'Ready soon', tone: 'muted' },
        { label: 'Bank', value: account?.bankName ?? 'Paga' },
        { label: 'Account name', value: account?.accountName ?? businessName ?? '' },
        ...extra,
      ]}
    />
  );
}
