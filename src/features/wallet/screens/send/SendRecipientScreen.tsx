import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '@/theme';
import {
  Avatar,
  Button,
  Divider,
  IconCircle,
  ListRow,
  ScreenLayout,
  ScreenTitle,
  SegmentedControl,
  Text,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { lookupRecipient } from '../../api';
import { RecipientField } from '../../components/RecipientField';
import { ACCOUNT_NUMBER_LENGTH, PHONE_LENGTH, RECENT_RECIPIENT_COUNT } from '../../constants';
import { useRecentRecipients } from '../../hooks';
import type { Recipient, RecipientLookupType } from '../../types';

const TABS: { label: string; value: RecipientLookupType }[] = [
  { label: 'Account number', value: 'account' },
  { label: 'Phone number', value: 'phone' },
];

/** Send: who to (5.20), name found (5.21), no wallet (5.22). */
export function SendRecipientScreen({ navigation }: RootStackScreenProps<'SendRecipient'>) {
  const { colors, spacing } = useTheme();
  const [type, setType] = useState<RecipientLookupType>('account');
  const [value, setValue] = useState('');

  const complete = value.length === (type === 'phone' ? PHONE_LENGTH : ACCOUNT_NUMBER_LENGTH);
  // Name check runs once all digits are in (Paga name enquiry).
  const lookup = useQuery({
    queryKey: ['wallet', 'lookup', type, value],
    queryFn: () => lookupRecipient(type, value),
    enabled: complete,
    staleTime: 60_000,
  });
  const recents = useRecentRecipients();

  useEffect(() => setValue(''), [type]);

  const found: Recipient | null | undefined = complete ? lookup.data : undefined;
  const notFound = complete && lookup.isSuccess && found === null;
  const goToAmount = (r: Recipient) =>
    navigation.navigate('SendAmount', { recipientName: r.name, accountNumber: r.accountNumber });

  return (
    <ScreenLayout
      leading="close"
      onLeadingPress={navigation.goBack}
      footer={<Button label="Continue" disabled={!found} onPress={() => found && goToAmount(found)} />}
    >
      <ScreenTitle title="Send money" subtitle="To another business on OnCRE." />
      <SegmentedControl options={TABS} value={type} onChange={setType} style={{ marginTop: spacing.md }} />

      <View style={{ marginTop: spacing.md }}>
        <RecipientField
          type={type}
          value={value}
          onChange={setValue}
          error={
            notFound
              ? `No OnCRE wallet uses this ${type === 'phone' ? 'phone number' : 'number'}. Check it and try again.`
              : lookup.isError
                ? "We couldn't check this number. Try again."
                : undefined
          }
        />
      </View>

      {complete && lookup.isFetching ? (
        <ActivityIndicator style={{ marginTop: spacing.md }} color={colors.text.secondary} />
      ) : found ? (
        <ListRow
          style={{ marginTop: spacing.xs }}
          leading={<IconCircle name="check-circle" tone="success" size={32} iconSize={18} />}
          title={found.name}
          description={found.description}
        />
      ) : null}

      {!complete && recents.data && recents.data.length > 0 ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text variant="caption" color="secondary">
            Recent
          </Text>
          {recents.data.slice(0, RECENT_RECIPIENT_COUNT).map((r, i, arr) => (
            <View key={r.accountNumber}>
              <ListRow
                leading={<Avatar name={r.name} size={32} />}
                title={r.name}
                description={r.accountNumber}
                showChevron
                onPress={() => goToAmount(r)}
              />
              {i < arr.length - 1 ? <Divider inset={44} /> : null}
            </View>
          ))}
        </View>
      ) : null}
    </ScreenLayout>
  );
}
