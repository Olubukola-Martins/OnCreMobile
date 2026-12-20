import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { Avatar } from '@/components/Avatar';
import { Text } from '@/components/Text';

export type NameChipProps = {
  /** Shown in the pill. */
  label: string;
  /** Initials source; defaults to `label` (pass the bare name when label has extras, e.g. "Access Bank ••4521"). */
  name?: string;
  style?: StyleProp<ViewStyle>;
};

/** Small pill with an initials avatar — who money went to on result screens. */
export function NameChip({ label, name, style }: NameChipProps) {
  const { colors, radius } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors.bg.secondary, borderRadius: radius.full }, style]}>
      <Avatar name={name ?? label} size={20} />
      <Text variant="labelSmall" color="primary" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
  },
});
