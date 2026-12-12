import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';
import { nairaParts } from '@/lib/currency';

export type BalanceAmountProps = {
  kobo: number;
  /** Mask the figures (balance hidden on this device). */
  hidden?: boolean;
  /** Render on the navy surface (white) or on a light surface (navy). */
  onInverse?: boolean;
  /** Smaller, muted ".00" after the whole naira. */
  showDecimals?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Big balance figure, e.g. ₦1,284,500.00, with the decimals de-emphasised.
 * Shared by the Home hero and the Wallet balance card.
 */
export function BalanceAmount({
  kobo,
  hidden = false,
  onInverse = true,
  showDecimals = true,
  style,
}: BalanceAmountProps) {
  const parts = nairaParts(kobo);
  const main = onInverse ? 'onBrand' : 'primary';
  const muted = onInverse ? 'onBrandMuted' : 'secondary';

  return (
    <View
      style={[styles.row, style]}
      accessible
      accessibilityLabel={hidden ? 'Balance hidden' : `${parts.symbol}${parts.main}${parts.decimals}`}
    >
      <Text variant="amountLarge" color={main}>
        {parts.symbol}
      </Text>
      {hidden ? (
        <Text variant="amountLarge" color={main} style={styles.dots}>
          {'• • • • • •'}
        </Text>
      ) : (
        <>
          <Text variant="amountLarge" color={main}>
            {parts.main}
          </Text>
          {showDecimals ? (
            <Text variant="amountMedium" color={muted} style={styles.decimals}>
              {parts.decimals}
            </Text>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  dots: {
    marginLeft: 6,
  },
  decimals: {
    marginLeft: 2,
  },
});
