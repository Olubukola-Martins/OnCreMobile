import React, { useEffect } from 'react';
import { Share } from 'react-native';

import { useTheme } from '@/theme';
import { AmountHeader, Button, DetailList, EmptyState, InlineAlert, ScreenLayout, Text } from '@/components';
import { MINUS, formatNairaShort } from '@/lib/currency';
import type { RootStackScreenProps } from '@/navigation/types';
import { useMarkNotificationRead, useNotifications } from '../hooks';
import {
  notificationAmount,
  notificationCaption,
  notificationIcon,
  notificationStatus,
} from '../notificationPresentation';
import type { Notification } from '../types';

type ReceiptRow = { label: string; value: string; tone: 'default' | 'muted' | 'success' };

/**
 * Receipt rows for the money kinds. 9.3 (received) shows the green net credit,
 * the case it belongs to and what's still owed; 9.4 (held) stops at the net
 * "You'll get" the user receives once the dispute clears.
 */
function receiptRows(notification: Notification): ReceiptRow[] {
  const r = notification.receipt;
  if (!r) {
    return [];
  }
  const held = notification.kind === 'payment_held';
  const common: ReceiptRow[] = [
    { label: 'Payment', value: formatNairaShort(r.paidKobo), tone: 'default' },
    { label: 'OnCRE commission (10%)', value: `${MINUS}${formatNairaShort(r.commissionKobo)}`, tone: 'muted' },
  ];
  if (held) {
    return [...common, { label: "You'll get", value: formatNairaShort(r.addedKobo), tone: 'default' }];
  }
  return [
    ...common,
    { label: 'Added to your wallet', value: formatNairaShort(r.addedKobo), tone: 'success' },
    { label: 'Case', value: r.payerName, tone: 'default' },
    { label: 'Still owed', value: formatNairaShort(r.stillOwedKobo), tone: 'default' },
    { label: 'Paid by', value: r.method, tone: 'default' },
    { label: 'Reference', value: r.reference, tone: 'default' },
  ];
}

/**
 * Notification detail: the two money kinds open a receipt-style screen
 * (9.3 Payment received / 9.4 Payment held). Everything else shows its body
 * plus a link to the thing it is about.
 */
export function NotificationDetailScreen({ navigation, route }: RootStackScreenProps<'NotificationDetail'>) {
  const { spacing } = useTheme();
  const { data } = useNotifications({ filter: 'all' });
  const notification = data.find(n => n.id === route.params.notificationId);
  const markRead = useMarkNotificationRead();

  // Opening a notification clears its dot.
  useEffect(() => {
    if (notification && !notification.read) {
      markRead.mutate(notification.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notification?.id]);

  if (!notification) {
    return (
      <ScreenLayout onLeadingPress={navigation.goBack} scroll={false}>
        <EmptyState
          icon="alert-circle"
          title="We couldn't open this notification"
          actionLabel="Go back"
          onAction={navigation.goBack}
        />
      </ScreenLayout>
    );
  }

  const amount = notificationAmount(notification);
  const status = notificationStatus(notification);
  const held = notification.kind === 'payment_held';

  const openTarget = () => {
    const target = notification.target;
    if (!target) {
      return;
    }
    switch (target.type) {
      case 'wallet_entry':
        navigation.navigate('WalletEntry', { entryId: target.entryId });
        break;
      case 'wallet_hold':
        navigation.navigate('WalletHold', { holdId: target.holdId });
        break;
      case 'case':
        navigation.navigate('Tabs', { screen: 'Recovery' });
        break;
      case 'credit':
        navigation.navigate('Tabs', { screen: 'Credit' });
        break;
      case 'settings':
        navigation.navigate('NotificationSettings');
        break;
    }
  };

  const rows = receiptRows(notification);
  const target = notification.target;
  const primaryLabel =
    target?.type === 'wallet_hold' ? 'View dispute' : target?.type === 'wallet_entry' ? 'View case' : 'Open';

  const onShareReceipt = async () => {
    const receipt = notification.receipt;
    if (!receipt) {
      return;
    }
    try {
      await Share.share({
        message: `${receipt.payerName} paid ${formatNairaShort(receipt.paidKobo)}. Reference ${receipt.reference}.`,
      });
    } catch {
      // User dismissed the share sheet.
    }
  };

  return (
    <ScreenLayout
      onLeadingPress={navigation.goBack}
      footer={
        target ? (
          <>
            <Button label={primaryLabel} onPress={openTarget} />
            {!held ? (
              <Button label="Share receipt" variant="secondary" onPress={onShareReceipt} />
            ) : null}
          </>
        ) : undefined
      }
    >
      {amount ? (
        <AmountHeader
          icon={notificationIcon(notification)}
          iconTone={held ? 'warning' : 'neutral'}
          caption={notificationCaption(notification)}
          amount={amount}
          status={status?.label}
          statusTone={status?.tone === 'warning' ? 'warning' : 'default'}
        />
      ) : (
        <AmountHeader
          icon={notificationIcon(notification)}
          caption={notification.title}
          amount={notification.body}
        />
      )}

      {notification.heldReason ? (
        <Text variant="body" color="secondary" style={{ marginBottom: spacing.md }}>
          {notification.heldReason}
        </Text>
      ) : null}

      {notification.detail ? (
        <InlineAlert tone={held ? 'warning' : 'info'} message={notification.detail} style={{ marginBottom: spacing.md }} />
      ) : null}

      {rows.length > 0 ? (
        <DetailList
          items={rows.map((row, i) => ({
            key: `${row.label}-${i}`,
            label: row.label,
            value: row.value,
            tone: row.tone,
          }))}
        />
      ) : null}
    </ScreenLayout>
  );
}
