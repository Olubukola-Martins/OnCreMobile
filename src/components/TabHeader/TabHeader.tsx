import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';

export type TabHeaderProps = {
  title: string;
  /** Right-aligned actions (e.g. an IconButton). */
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Large left-aligned title for a tab root (Wallet, Recovery, Credit …). */
export function TabHeader({ title, right, style }: TabHeaderProps) {
  return (
    <View style={[styles.row, style]}>
      <Text variant="h2" color="primary" accessibilityRole="header">
        {title}
      </Text>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  right: {
    flexDirection: 'row',
    gap: 12,
  },
});
