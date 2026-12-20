import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';

export type ActionTileItem = {
  key: string;
  label: string;
  icon: IconName;
  /** The one emphasised tile (white on navy). Only applies on `inverse`. */
  primary?: boolean;
  disabled?: boolean;
  onPress?: () => void;
};

export type ActionTilesProps = {
  actions: ActionTileItem[];
  /** `inverse` = on the navy hero (Home); `light` = on the canvas (Wallet). */
  surface?: 'inverse' | 'light';
  /** Circle diameter. */
  size?: number;
  style?: StyleProp<ViewStyle>;
};

function ActionTile({
  label,
  icon,
  primary,
  disabled,
  onPress,
  surface,
  size,
}: Omit<ActionTileItem, 'key'> & { surface: 'inverse' | 'light'; size: number }) {
  const { colors } = useTheme();
  const inverse = surface === 'inverse';

  const bg = inverse
    ? primary
      ? colors.bg.surface
      : 'rgba(255,255,255,0.14)'
    : colors.bg.secondary;
  const fg = inverse ? (primary ? colors.brand.strong : colors.text.onBrand) : colors.text.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
        <Icon name={icon} size={24} color={fg} />
      </View>
      <Text variant="labelSmall" color={inverse ? 'onBrand' : 'primary'}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Row of round action tiles (Add money, Send, Withdraw …). */
export function ActionTiles({ actions, surface = 'inverse', size = 56, style }: ActionTilesProps) {
  return (
    <View style={[styles.row, style]}>
      {actions.map(({ key, ...rest }) => (
        <ActionTile key={key} {...rest} surface={surface} size={size} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tile: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
