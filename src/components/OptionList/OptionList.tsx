import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';

export type OptionListProps<T extends string> = {
  options: ReadonlyArray<{ label: string; value: T }>;
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Single-choice list of plain rows with a check on the selected one
 * (date ranges, statement periods). Lighter than ChoiceCard for short labels.
 */
export function OptionList<T extends string>({ options, value, onChange, style }: OptionListProps<T>) {
  const { colors } = useTheme();

  return (
    <View style={style} accessibilityRole="radiogroup">
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.row,
              {
                borderBottomColor: colors.border.default,
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Text variant={selected ? 'bodyStrong' : 'body'} color="primary" style={styles.label}>
              {option.label}
            </Text>
            {selected ? <Icon name="check" size={20} color={colors.text.primary} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    flex: 1,
  },
});
