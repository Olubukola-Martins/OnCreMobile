import { Share } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';

import { showToast } from '@/store/toast';
import type { PagaAccount } from './types';

/** Copy the 10 digits only (5.7 dev note) and confirm with a toast. */
export function copyAccountNumber(account: PagaAccount) {
  Clipboard.setString(account.accountNumber);
  showToast('Copied');
}

/** Phone share sheet: "Pay Mama Amaka Provisions. Paga, 1234567890." (5.7). */
export async function shareAccountDetails(account: PagaAccount) {
  try {
    await Share.share({
      message: `Pay ${account.accountName}. ${account.bankName}, ${account.accountNumber}.`,
    });
  } catch {
    // User dismissed or the OS refused — nothing to recover.
  }
}
