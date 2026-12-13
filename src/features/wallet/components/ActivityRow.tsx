import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { IconCircle, ListRow, Text } from '@/components';
import { MASKED_AMOUNT, formatNairaShort, formatNairaSigned } from '@/lib/currency';
import { relativeTimeLabel } from '@/lib/dates';
import { entryIcon, entryRowFlag, entrySubtitle, entryTitle } from '../entryPresentation';
import type { WalletEntry } from '../types';

export type ActivityRowProps = {
  entry: WalletEntry;
  hidden?: boolean;
  onPress?: () => void;
};

/** One ledger line: direction icon, title/subtitle, signed amount + time or status. */
export function ActivityRow({ entry, hidden = false, onPress }: ActivityRowProps) {
  const { colors } = useTheme();
  const flag = entryRowFlag(entry);
  // Held money hasn't reached Available: no "+" and muted, so it doesn't read as arrived (5.8).
  const held = entry.kind === 'held_payment';
  const amountText = hidden
    ? MASKED_AMOUNT
    : held
      ? formatNairaShort(entry.amountKobo)
      : formatNairaSigned(entry.amountKobo);
  const flagColor = flag
    ? {
        default: colors.text.secondary,
        success: colors.status.success.fg,
        warning: colors.status.warning.fg,
        error: colors.status.error.fg,
      }[flag.tone]
    : colors.text.tertiary;

  return (
    <ListRow
      title={entryTitle(entry)}
      description={entrySubtitle(entry)}
      leading={<IconCircle name={entryIcon(entry)} size={32} iconSize={16} />}
      onPress={onPress}
      trailing={
        <View style={styles.trailing}>
          <Text variant="bodyStrong" color={held ? 'secondary' : 'primary'}>
            {amountText}
          </Text>
          <Text variant="caption" style={{ color: flagColor }}>
            {flag?.label ?? relativeTimeLabel(entry.occurredAt)}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  trailing: {
    alignItems: 'flex-end',
    gap: 2,
  },
});
