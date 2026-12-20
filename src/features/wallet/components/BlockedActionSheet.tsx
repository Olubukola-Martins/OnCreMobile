import React from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet, Button } from '@/components';

export type BlockedActionSheetProps = {
  visible: boolean;
  onClose: () => void;
  onContinue: () => void;
  /** Names the blocked action, e.g. "receive payments", "send money". */
  action?: string;
};

/**
 * One sheet for every action blocked by a restricted wallet (5.40). Reusable
 * from Home or anywhere else that offers money actions.
 */
export function BlockedActionSheet({
  visible,
  onClose,
  onContinue,
  action = 'receive payments',
}: BlockedActionSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Finish wallet setup first"
      subtitle={`Complete your wallet setup to ${action}. Verify your BVN to unlock your wallet.`}
    >
      <View style={styles.actions}>
        <Button
          label="Create wallet to unlock"
          onPress={() => {
            onClose();
            onContinue();
          }}
        />
        <Button label="Not now" variant="ghost" onPress={onClose} style={styles.ghost} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 8,
  },
  ghost: {
    paddingVertical: 12,
  },
});
