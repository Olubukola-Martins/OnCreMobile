import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Text } from '@/components/Text';

/** `link` = blue + tappable; status tones colour the value only. */
export type DetailValueTone = 'default' | 'muted' | 'link' | 'success' | 'warning' | 'error';

export type DetailRowProps = {
  label: string;
  value: ReactNode;
  tone?: DetailValueTone;
  onPress?: () => void;
  /** Hide the bottom hairline (last row). */
  last?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** "Label ........ Value" line used on receipts, detail and confirm screens. */
export function DetailRow({ label, value, tone = 'default', onPress, last = false, style }: DetailRowProps) {
  const { colors } = useTheme();

  const valueColor: Record<DetailValueTone, string> = {
    default: colors.text.primary,
    muted: colors.text.secondary,
    link: colors.text.brand,
    success: colors.status.success.fg,
    warning: colors.status.warning.fg,
    error: colors.status.error.fg,
  };

  const valueNode =
    typeof value === 'string' || typeof value === 'number' ? (
      <Text variant="bodyStrong" align="right" style={[styles.value, { color: valueColor[tone] }]}>
        {value}
      </Text>
    ) : (
      value
    );

  const rowStyle = [
    styles.row,
    last ? null : { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border.default },
  ];

  const body = (
    <>
      <Text variant="body" color="secondary" style={styles.label}>
        {label}
      </Text>
      {valueNode}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={typeof value === 'string' ? `${label}: ${value}` : label}
        onPress={onPress}
        style={({ pressed }) => [rowStyle, { opacity: pressed ? 0.6 : 1 }, style]}
      >
        {body}
      </Pressable>
    );
  }

  return <View style={[rowStyle, style]}>{body}</View>;
}

export type DetailItem = Omit<DetailRowProps, 'last' | 'style'> & { key?: string };

export type DetailListProps = {
  items: ReadonlyArray<DetailItem | false | null | undefined>;
  style?: StyleProp<ViewStyle>;
};

/** Stack of DetailRows; falsy items are skipped so callers can inline conditions. */
export function DetailList({ items, style }: DetailListProps) {
  const rows = items.filter(Boolean) as DetailItem[];
  return (
    <View style={style}>
      {rows.map((item, i) => {
        const { key, ...rowProps } = item;
        return <DetailRow key={key ?? item.label} {...rowProps} last={i === rows.length - 1} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingVertical: 14,
    gap: 16,
  },
  label: {
    flexShrink: 0,
    maxWidth: '50%',
  },
  value: {
    flex: 1,
  },
});
