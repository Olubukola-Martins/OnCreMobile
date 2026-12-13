import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { useToastStore } from '@/store/toast';

const VISIBLE_MS = 2000;

/** Mount once near the app root. Shows the latest `showToast()` message. */
export function ToastHost() {
  const { colors, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const message = useToastStore(s => s.message);
  const id = useToastStore(s => s.id);
  const hide = useToastStore(s => s.hide);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) {
      return;
    }
    AccessibilityInfo.announceForAccessibility(message);
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => hide());
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id, message, hide, opacity]);

  if (!message) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        {
          opacity,
          bottom: insets.bottom + 96,
          backgroundColor: colors.bg.inverse,
          borderRadius: radius.full,
        },
      ]}
    >
      <Icon name="check" size={16} color={colors.text.onBrand} />
      <Text variant="bodyStrong" color="onBrand">
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});
