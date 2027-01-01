import React, { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import {
  Button,
  Divider,
  Icon,
  IconCircle,
  ListRow,
  ScreenLayout,
  ScreenTitle,
  Skeleton,
  Text,
} from '@/components';
import { showToast } from '@/store/toast';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSupport } from '../hooks';

export function HelpSupportScreen({ navigation }: RootStackScreenProps<'HelpSupport'>) {
  const { colors, spacing } = useTheme();
  const { data, isPending, isError, refetch } = useSupport();
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const startContact = (action: 'call' | 'message') => {
    if (action === 'call') {
      Linking.openURL('tel:+2341234567890').catch(() => showToast('Could not open the dialer'));
    } else {
      Linking.openURL('mailto:support@oncre.com').catch(() => showToast('Could not open your email app'));
    }
  };

  return (
    <ScreenLayout contentStyle={styles.content} onLeadingPress={navigation.goBack}>
      <ScreenTitle title="Help and support" titleVariant="h1" />

      {isPending ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Skeleton height={160} radiusValue={12} />
          <Skeleton height={200} radiusValue={12} />
        </View>
      ) : isError || !data ? (
        <Button label="Retry" variant="secondary" style={{ marginTop: spacing.md }} onPress={() => refetch()} />
      ) : (
        <>
          <View style={styles.contacts}>
            {data.contacts.map((contact, i) => (
              <View key={contact.id}>
                <ListRow
                  leading={<IconCircle name={contact.icon} size={40} />}
                  title={contact.title}
                  description={contact.description}
                  showChevron
                  trailingGap={12}
                  style={styles.contactRow}
                  onPress={() => startContact(contact.action)}
                />
                {i < data.contacts.length - 1 ? <Divider /> : null}
              </View>
            ))}
          </View>

          <Text variant="caption" color="secondary" style={styles.sectionLabel}>
            Common questions
          </Text>

          <View>
            {data.faqs.map((faq, i) => {
              const open = openFaq === faq.id;
              return (
                <View key={faq.id}>
                  <ListRow
                    title={faq.question}
                    showChevron={false}
                    trailing={
                      <Icon
                        name={open ? 'chevron-down' : 'chevron-right'}
                        size={20}
                        color={colors.text.secondary}
                      />
                    }
                    onPress={() => setOpenFaq(open ? null : faq.id)}
                  />
                  {open ? (
                    <Text variant="body" color="secondary" style={styles.answer}>
                      {faq.answer}
                    </Text>
                  ) : null}
                  {i < data.faqs.length - 1 ? <Divider /> : null}
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  contacts: {
    marginTop: 18,
  },
  contactRow: {
    paddingVertical: 14,
  },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 28,
  },
  answer: {
    paddingBottom: 12,
    paddingRight: 32,
  },
});
