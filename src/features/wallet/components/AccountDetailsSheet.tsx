import React from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet, Button } from '@/components';
import { copyAccountNumber, shareAccountDetails } from '../accountActions';
import type { PagaAccount } from '../types';
import { AccountDetailsList } from './AccountDetailsList';

export type AccountDetailsSheetProps = {
  visible: boolean;
  onClose: () => void;
  account: PagaAccount;
};

/** "Your account details" sheet opened by Share on the Wallet card (5.7). */
export function AccountDetailsSheet({ visible, onClose, account }: AccountDetailsSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Your account details"
      subtitle="Anyone can pay you from any bank app with these."
    >
      <AccountDetailsList account={account} />
      <View style={styles.actions}>
        <Button label="Share details" onPress={() => shareAccountDetails(account)} />
        <Button label="Copy number" variant="ghost" onPress={() => copyAccountNumber(account)} style={styles.ghost} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 8,
    marginTop: 16,
  },
  ghost: {
    paddingVertical: 12,
  },
});
