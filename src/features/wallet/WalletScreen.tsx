import React, { useState } from 'react';
import { RefreshControl, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '@/theme';
import {
  ActionTiles,
  EmptyState,
  IconButton,
  InlineAlert,
  TabHeader,
  Text,
  TextLink,
  type ActionTileItem,
} from '@/components';
import { formatNairaShort } from '@/lib/currency';
import { formatTime } from '@/lib/dates';
import type { RootStackNavigation } from '@/navigation/types';
import { useSessionStore } from '@/store/session';
import { showToast } from '@/store/toast';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { copyAccountNumber } from './accountActions';
import { AccountDetailsSheet } from './components/AccountDetailsSheet';
import { ActivityList } from './components/ActivityList';
import { WalletBalanceCard } from './components/WalletBalanceCard';
import { WalletDevBar } from './components/WalletDevBar';
import { WalletSetupCard } from './components/WalletSetupCard';
import { WalletSkeleton } from './components/WalletSkeleton';
import { useWalletSummary } from './hooks';
import type { WalletEntry, WalletSummary } from './types';
import { walletCapabilities } from './walletRules';

/**
 * Wallet tab (UC-W1): 5.1 main, 5.2 hidden, 5.3 stale, 5.4 pending,
 * 5.5 frozen, 5.6 new/empty, 5.39 restricted, 5.7 share sheet. The blocked-action
 * sheet (5.40) opens from money actions *outside* this tab (see BlockedActionSheet).
 */
export function WalletScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<RootStackNavigation>();

  const hidden = !useSessionStore(s => s.balanceVisible);
  const toggleHidden = useSessionStore(s => s.toggleBalanceVisible);

  const { view, refetch, isRefetching } = useWalletSummary();
  const pull = usePullToRefresh(refetch);
  const [shareOpen, setShareOpen] = useState(false);

  // TODO(KYC): route to the BVN / wallet-creation flow once it exists; resumes at the last step.
  const startSetup = () => showToast('Wallet setup opens here');
  const openEntry = (entry: WalletEntry) =>
    entry.kind === 'held_payment'
      ? navigation.navigate('WalletHold', { holdId: entry.holdId })
      : navigation.navigate('WalletEntry', { entryId: entry.id });

  const data: WalletSummary | undefined = view.kind === 'ready' || view.kind === 'stale' ? view.data : undefined;
  const isStale = view.kind === 'stale';
  const status = data?.status ?? 'active';
  const caps = walletCapabilities(status);
  const isRestricted = status === 'restricted';
  const isPending = status === 'pending';
  const isFrozen = status === 'frozen';

  const actions: ActionTileItem[] = [
    {
      key: 'fund',
      label: 'Add money',
      icon: 'plus',
      disabled: !caps.canFund,
      onPress: () => navigation.navigate('WalletAddMoney'),
    },
    {
      key: 'send',
      label: 'Send',
      icon: 'arrow-left-right',
      disabled: !caps.canSend,
      onPress: () => navigation.navigate('SendRecipient'),
    },
    {
      key: 'withdraw',
      label: 'Withdraw',
      icon: 'arrow-up',
      disabled: !caps.canWithdraw,
      onPress: () => navigation.navigate('WithdrawAmount'),
    },
  ];

  const subtitle = !data
    ? undefined
    : isRestricted
      ? 'Not set up'
      : isPending
        ? 'Your wallet is being set up'
        : isStale
          ? `Last updated ${formatTime(data.balanceAsOf)}`
          : undefined;

  const renderBody = () => {
    if (view.kind === 'loading') {
      return <WalletSkeleton />;
    }
    if (view.kind === 'error' || !data) {
      return (
        <EmptyState
          fill={false}
          style={styles.error}
          icon="alert-circle"
          title="We couldn't load your wallet"
          description="Check your connection and try again. Your money is safe."
          actionLabel="Retry"
          onAction={refetch}
          actionLoading={isRefetching}
        />
      );
    }

    return (
      <>
        <WalletBalanceCard
          availableKobo={data.availableKobo}
          hidden={hidden}
          onToggleHidden={toggleHidden}
          subtitle={subtitle}
          account={data.account}
          accountPlaceholder={isPending ? 'Ready soon' : 'No account number yet'}
          onCopy={data.account ? () => copyAccountNumber(data.account!) : undefined}
          onShare={() => setShareOpen(true)}
        />

        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          {isStale ? (
            <InlineAlert
              tone="warning"
              message={`We couldn't refresh your balance, so this is from ${formatTime(data.balanceAsOf)}. Pull down to try again.`}
            />
          ) : null}
          {isRestricted ? (
            <InlineAlert
              tone="warning"
              message="Your wallet is restricted. Complete BVN verification to create your wallet and unlock payments."
            />
          ) : null}
          {isPending ? (
            <InlineAlert
              tone="info"
              message="Paga is setting up your wallet. Fund, Send and Withdraw open when it's ready. You can add debts now."
            />
          ) : null}
          {isFrozen ? (
            <InlineAlert
              tone="error"
              message="Your wallet is frozen. Money can still come in, but it's held, and sending and withdrawing are paused. Contact OnCRE support."
              accessibilityHint="Opens Help"
              onPress={() => navigation.navigate('Tabs', { screen: 'More' })}
            />
          ) : null}
          {data.onHoldKobo > 0 ? (
            <InlineAlert
              tone="warning"
              message={
                hidden
                  ? 'Some of your money is on hold. Tap to see why.'
                  : `${formatNairaShort(data.onHoldKobo)} is on hold and can't be used yet. Tap to see why.`
              }
              accessibilityHint="Opens On hold"
              onPress={() => navigation.navigate('WalletOnHold')}
            />
          ) : null}
        </View>

        {isRestricted && data.setup ? (
          <View style={{ marginTop: spacing.xl }}>
            <WalletSetupCard setup={data.setup} onContinue={startSetup} />
          </View>
        ) : (
          <>
            {caps.showActions ? (
              <ActionTiles actions={actions} surface="light" size={48} style={{ marginTop: spacing.xl }} />
            ) : null}

            <View style={{ marginTop: spacing.xl }}>
              <View style={styles.sectionRow}>
                <Text variant="h4" color="primary">
                  Activity
                </Text>
                {data.recent.length > 0 ? (
                  <TextLink label="See all" onPress={() => navigation.navigate('WalletActivity')} />
                ) : null}
              </View>

              {data.recent.length > 0 ? (
                <ActivityList entries={data.recent} hidden={hidden} onPressEntry={openEntry} />
              ) : (
                <View style={[styles.empty, { gap: spacing.xxs }]}>
                  <Text variant="bodyStrong" color="primary">
                    No activity yet
                  </Text>
                  <Text variant="body" color="secondary">
                    {isPending
                      ? 'Money you receive, send or withdraw will show here.'
                      : 'Share your account number to get paid, or add money from any bank.'}
                  </Text>
                  {caps.canShareAccount && data.account ? (
                    <TextLink
                      label="Share account number"
                      onPress={() => setShareOpen(true)}
                      style={{ marginTop: spacing.xxs }}
                    />
                  ) : null}
                </View>
              )}
            </View>
          </>
        )}
      </>
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg.surface, paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <View style={{ paddingHorizontal: spacing.lg }}>
        <TabHeader
          title="Wallet"
          right={
            <IconButton
              name="file-text"
              accessibilityLabel="Get a statement"
              disabled={!data || isPending || isRestricted}
              onPress={() => navigation.navigate('WalletStatement')}
            />
          }
        />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl {...pull.refreshControl} tintColor={colors.text.secondary} />
        }
      >
        {renderBody()}
      </ScrollView>

      {data?.account ? (
        <AccountDetailsSheet visible={shareOpen} onClose={() => setShareOpen(false)} account={data.account} />
      ) : null}
      <WalletDevBar />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  empty: {
    marginTop: 12,
  },
  error: {
    marginTop: 64,
  },
});
