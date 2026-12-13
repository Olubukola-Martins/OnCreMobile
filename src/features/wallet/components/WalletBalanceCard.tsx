import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { BalanceAmount, Icon, IconButton, Text } from '@/components';
import type { PagaAccount } from '../types';

export type WalletBalanceCardProps = {
  availableKobo: number;
  hidden: boolean;
  onToggleHidden: () => void;
  /** Line under the amount ("Last updated 10:05", "Not set up" …). */
  subtitle?: string;
  account: PagaAccount | null;
  /** Shown instead of the number when there is none ("No account number yet", "Ready soon"). */
  accountPlaceholder?: string;
  onCopy?: () => void;
  onShare?: () => void;
};

/**
 * Navy card on the Wallet tab (5.1): Available + eye, the big balance, and the
 * Paga account number with copy/share. The number stays visible when amounts
 * are hidden — it is meant to be shared (5.2).
 */
export function WalletBalanceCard({
  availableKobo,
  hidden,
  onToggleHidden,
  subtitle,
  account,
  accountPlaceholder = 'No account number yet',
  onCopy,
  onShare,
}: WalletBalanceCardProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.bg.inverse, borderRadius: radius.lg, padding: spacing.md }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hidden ? 'Show amounts' : 'Hide amounts'}
        onPress={onToggleHidden}
        hitSlop={8}
        style={styles.labelRow}
      >
        <Text variant="body" color="onBrandMuted">
          Available
        </Text>
        <Icon name={hidden ? 'eye-off' : 'eye'} size={18} color={colors.text.onBrandMuted} />
      </Pressable>

      <BalanceAmount kobo={availableKobo} hidden={hidden} showDecimals={false} style={styles.amount} />

      {subtitle ? (
        <Text variant="caption" color="onBrandMuted">
          {subtitle}
        </Text>
      ) : null}

      <View style={[styles.divider, { marginVertical: spacing.sm }]} />

      <View style={styles.accountRow}>
        <View style={styles.accountText}>
          <Text variant="caption" color="onBrandMuted">
            Paga account number
          </Text>
          <Text variant="bodyStrong" color="onBrand" selectable={!!account}>
            {account ? account.accountNumber : accountPlaceholder}
          </Text>
        </View>
        {account ? (
          <View style={styles.accountActions}>
            <IconButton name="copy" tone="inverse" accessibilityLabel="Copy account number" onPress={onCopy} />
            <IconButton name="share" tone="inverse" accessibilityLabel="Share account details" onPress={onShare} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {},
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  amount: {
    marginTop: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accountText: {
    flex: 1,
    gap: 2,
  },
  accountActions: {
    flexDirection: 'row',
    gap: 12,
  },
});
