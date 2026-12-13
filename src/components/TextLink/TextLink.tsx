import React from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import type { TypographyVariant } from '@/theme';
import { Text } from '@/components/Text';

export type TextLinkProps = {
  label: string;
  onPress?: () => void;
  variant?: TypographyVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Inline blue text action ("See all", "Change", "See why"). Unlike a ghost
 * Button it has no padding, so it lines up with surrounding text.
 */
export function TextLink({
  label,
  onPress,
  variant = 'bodyStrong',
  disabled = false,
  accessibilityLabel,
  style,
}: TextLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Text variant={variant} color={disabled ? 'disabled' : 'brand'}>
        {label}
      </Text>
    </Pressable>
  );
}
