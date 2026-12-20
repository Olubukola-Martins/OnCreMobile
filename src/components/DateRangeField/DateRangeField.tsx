import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { useTheme } from '@/theme';
import { FieldShell } from '@/components/Field';
import { Text } from '@/components/Text';
import { formatDate } from '@/lib/dates';

export type DateRange = { from: Date; to: Date };

export type DateRangeFieldProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** Latest selectable day (defaults to today). */
  maximumDate?: Date;
  minimumDate?: Date;
  style?: StyleProp<ViewStyle>;
};

type Side = 'from' | 'to';

/**
 * From / To pair that opens the native date picker on each field. Enforces
 * From ≤ To ≤ maximumDate (UC-W1 5.9: "can't be before From or after today").
 * Android uses the system dialog; iOS expands an inline picker underneath.
 */
export function DateRangeField({
  value,
  onChange,
  maximumDate = new Date(),
  minimumDate,
  style,
}: DateRangeFieldProps) {
  const { colors, isDark } = useTheme();
  const [active, setActive] = useState<Side | null>(null);

  const bounds = (side: Side) =>
    side === 'from'
      ? { minimumDate, maximumDate: value.to }
      : { minimumDate: value.from, maximumDate };

  const apply = (side: Side, date: Date) => onChange({ ...value, [side]: date });

  const open = (side: Side) => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: value[side],
        mode: 'date',
        ...bounds(side),
        onValueChange: (_event, date) => apply(side, date),
      });
      return;
    }
    setActive(current => (current === side ? null : side));
  };

  const field = (side: Side, label: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${formatDate(value[side])}`}
      onPress={() => open(side)}
      style={styles.half}
    >
      <FieldShell label={label} focused={active === side}>
        <Text variant="bodyLarge" color="primary">
          {formatDate(value[side])}
        </Text>
      </FieldShell>
    </Pressable>
  );

  return (
    <View style={style}>
      <View style={styles.row}>
        {field('from', 'From')}
        {field('to', 'To')}
      </View>
      {Platform.OS === 'ios' && active ? (
        <DateTimePicker
          value={value[active]}
          mode="date"
          display="inline"
          accentColor={colors.brand.primary}
          themeVariant={isDark ? 'dark' : 'light'}
          {...bounds(active)}
          onValueChange={(_event, date) => apply(active, date)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
});
