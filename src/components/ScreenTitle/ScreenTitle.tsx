import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';
import type { TypographyVariant } from '@/theme';

export type ScreenTitleProps = {
  title: string;
  /** One or two short sentences that say what this step is for. */
  subtitle?: string;
  titleVariant?: TypographyVariant;
  subtitleSpacing?: number;
  style?: StyleProp<ViewStyle>;
};

/** Step/screen title block. */
export function ScreenTitle({ title, subtitle, titleVariant = 'h2', subtitleSpacing = 12, style }: ScreenTitleProps) {
  return (
    <View style={style}>
      <Text variant={titleVariant} color="primary">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: subtitleSpacing }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
