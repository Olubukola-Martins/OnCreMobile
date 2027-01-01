import React from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '@/theme';
import { Avatar, Button, Divider, ListRow, Text } from '@/components';
import { showToast } from '@/store/toast';
import { useActiveBusiness } from '@/store/session';
import type { RootStackNavigation } from '@/navigation/types';
import { MOCK_OWNER_PHONE_SHORT } from '../mocks';
import { usePayoutAccount } from '../hooks';

const APP_VERSION = 'OnCRE 1.0.0';

export function MoreScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<RootStackNavigation>();
  const business = useActiveBusiness();
  const { data: payout } = usePayoutAccount();

  const payoutTrailing = payout ? `${payout.bankName} ••${payout.accountLast4}` : undefined;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg.surface, paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="h1" color="primary" accessibilityRole="header">
          More
        </Text>

        <ListRow
          leading={
            <Avatar
              name={business.name}
              size={40}
              fontSize={15}
              style={{ backgroundColor: colors.bg.secondary }}
            />
          }
          title={business.name}
          description={`${business.role} · ${MOCK_OWNER_PHONE_SHORT}`}
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('BusinessProfile')}
          style={styles.accountRow}
        />

        <Text variant="caption" color="secondary" style={styles.sectionLabel}>
          Money
        </Text>
        <ListRow
          title="Payout account"
          trailingText={
            payoutTrailing
              ? { primary: payoutTrailing, primaryVariant: 'body', primaryColor: 'secondary' }
              : undefined
          }
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('PayoutAccount')}
        />
        <Divider />

        <Text variant="caption" color="secondary" style={styles.sectionLabel}>
          Preferences
        </Text>
        <ListRow
          title="Account verification"
          trailingText={{ primary: 'Tier 1', primaryVariant: 'body', primaryColor: 'secondary' }}
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('AccountVerification')}
        />
        <Divider />
        <ListRow
          title="Notifications"
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('NotificationSettings')}
        />
        <Divider />
        <ListRow
          title="Security"
          trailingText={{ primary: 'PIN, Face ID', primaryVariant: 'body', primaryColor: 'secondary' }}
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('Security')}
        />
        <Divider />
        <ListRow
          title="Language"
          trailingText={{ primary: 'English', primaryVariant: 'body', primaryColor: 'secondary' }}
          showChevron
          trailingGap={12}
          onPress={() => showToast('More languages are coming')}
        />

        <Text variant="caption" color="secondary" style={styles.sectionLabel}>
          Support
        </Text>
        <ListRow
          title="Help and support"
          showChevron
          trailingGap={12}
          onPress={() => navigation.navigate('HelpSupport')}
        />
        <Divider />
        <ListRow
          title="Terms and privacy"
          showChevron
          trailingGap={12}
          onPress={() => showToast('Terms open here')}
        />

        <Button
          label="Sign out"
          variant="secondary"
          style={styles.signOut}
          onPress={() => showToast('Sign out is not wired yet')}
        />

        <Text variant="caption" color="secondary" align="center" style={styles.version}>
          {APP_VERSION}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  accountRow: {
    marginTop: 20,
  },
  sectionLabel: {
    marginTop: 20,
    marginBottom: 8,
  },
  signOut: {
    marginTop: 20,
  },
  version: {
    marginTop: 8,
  },
});
