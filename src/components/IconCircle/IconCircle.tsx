import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type IconName } from '@/components/Icon';

export type IconCircleTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

export type IconCircleProps = {
  name?: IconName;
  /** Circle diameter. Icon scales to ~half unless `iconSize` is set. */
  size?: number;
  iconSize?: number;
  iconColor?: string;
  tone?: IconCircleTone;
  /** Custom content instead of an icon (e.g. a spinner). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Round icon badge: activity rows (32), detail headers (40), result and empty
 * states (56). Status colour comes from the semantic status roles.
 */
export function IconCircle({ name, size = 40, iconSize, iconColor, tone = 'neutral', children, style }: IconCircleProps) {
  const { colors } = useTheme();

  const palette: Record<IconCircleTone, { bg: string; fg: string }> = {
    neutral: { bg: colors.bg.secondary, fg: colors.text.primary },
    brand: { bg: colors.brand.subtle, fg: colors.brand.strong },
    success: { bg: colors.status.success.bg, fg: colors.status.success.fg },
    warning: { bg: colors.status.warning.bg, fg: colors.status.warning.fg },
    error: { bg: colors.status.error.bg, fg: colors.status.error.fg },
  };
  const { bg, fg } = palette[tone];

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }, style]}>
      {children ?? (name ? <Icon name={name} size={iconSize ?? Math.round(size * 0.5)} color={iconColor ?? fg} /> : null)}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
