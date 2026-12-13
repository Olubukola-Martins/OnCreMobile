import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import type { IconName } from '@/components/Icon';
import { IconCircle, type IconCircleTone } from '@/components/IconCircle';
import { Text } from '@/components/Text';

export type AmountHeaderStatusTone = 'default' | 'success' | 'warning' | 'error';

export type AmountHeaderProps = {
  icon?: IconName;
  iconTone?: IconCircleTone;
  /** Custom node in place of the icon circle (spinner etc.). */
  iconNode?: ReactNode;
  /** Small line above the amount, e.g. "Recovery payment from Chidi Stores". */
  caption?: string;
  /** Pre-formatted amount, e.g. "+₦15,000". */
  amount: string;
  /** Node under the amount (status line, name chip …). */
  status?: string;
  statusTone?: AmountHeaderStatusTone;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Centred header for money detail and result screens: icon, caption, big
 * amount, status. Used by entry details (5.10–5.12), hold detail, money in,
 * and the send/withdraw result screens.
 */
export function AmountHeader({
  icon,
  iconTone = 'neutral',
  iconNode,
  caption,
  amount,
  status,
  statusTone = 'default',
  children,
  style,
}: AmountHeaderProps) {
  const { colors } = useTheme();
  const statusColor: Record<AmountHeaderStatusTone, string> = {
    default: colors.text.secondary,
    success: colors.status.success.fg,
    warning: colors.status.warning.fg,
    error: colors.status.error.fg,
  };

  return (
    <View style={[styles.container, style]}>
      {iconNode ?? (icon ? <IconCircle name={icon} tone={iconTone} size={40} iconSize={20} /> : null)}
      {caption ? (
        <Text variant="body" color="secondary" align="center" style={styles.caption}>
          {caption}
        </Text>
      ) : null}
      <Text variant="display" color="primary" align="center">
        {amount}
      </Text>
      {status ? (
        <Text variant="bodyStrong" align="center" style={{ color: statusColor[statusTone] }}>
          {status}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    paddingBottom: 16,
  },
  caption: {
    marginTop: 8,
  },
});
