import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import type { IconName } from '@/components/Icon';
import { IconCircle } from '@/components/IconCircle';
import { NameChip } from '@/components/NameChip';
import { Text } from '@/components/Text';

export type ResultKind = 'loading' | 'success' | 'pending' | 'error';

export type ResultViewProps = {
  kind: ResultKind;
  /** Pre-formatted amount, e.g. "₦20,000". */
  amount: string;
  /** Counterparty shown in the chip. */
  recipientLabel: string;
  /** Initials source when the label has extras ("Access Bank ••4521" → "Access Bank"). */
  recipientName?: string;
  title: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
};

const KIND_ICON: Record<Exclude<ResultKind, 'loading'>, { icon: IconName; tone: 'success' | 'neutral' | 'error' }> = {
  success: { icon: 'check-circle', tone: 'success' },
  pending: { icon: 'clock', tone: 'neutral' },
  error: { icon: 'alert-circle', tone: 'error' },
};

/**
 * Money-movement outcome: Sending… / Sent / On its way / Paid / Couldn't send.
 * Shared by Send (5.26–5.28) and Withdraw (5.36–5.38). Buttons live in the
 * screen footer so each flow decides its own actions.
 */
export function ResultView({
  kind,
  amount,
  recipientLabel,
  recipientName,
  title,
  description,
  style,
}: ResultViewProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]} accessibilityLiveRegion="polite">
      {kind === 'loading' ? (
        <IconCircle size={56}>
          <ActivityIndicator color={colors.text.primary} />
        </IconCircle>
      ) : (
        <IconCircle name={KIND_ICON[kind].icon} tone={KIND_ICON[kind].tone} size={56} iconSize={28} />
      )}
      <Text variant="display" color="primary" align="center" style={styles.amount}>
        {amount}
      </Text>
      <NameChip label={recipientLabel} name={recipientName} />
      <Text variant="h3" color="primary" align="center" style={styles.title}>
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="secondary" align="center">
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  amount: {
    marginTop: 12,
  },
  title: {
    marginTop: 8,
  },
});
