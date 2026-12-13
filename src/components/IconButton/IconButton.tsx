import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type IconName } from '@/components/Icon';

export type IconButtonProps = {
  name: IconName;
  onPress?: () => void;
  /** Required: icon-only controls must say what they do. */
  accessibilityLabel: string;
  /** `subtle` = grey circle on light surfaces; `inverse` = translucent on navy. */
  tone?: 'subtle' | 'inverse';
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Round icon-only button (copy, share, statement …) with a 44px tap target. */
export function IconButton({
  name,
  onPress,
  accessibilityLabel,
  tone = 'subtle',
  size = 36,
  disabled = false,
  style,
}: IconButtonProps) {
  const { colors, sizing } = useTheme();
  const bg = tone === 'inverse' ? 'rgba(255,255,255,0.14)' : colors.bg.secondary;
  const fg = tone === 'inverse' ? colors.text.onBrand : colors.text.primary;
  const slop = Math.max(0, (sizing.minTapTarget - size) / 2);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={slop}
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Icon name={name} size={Math.round(size * 0.5)} color={fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
