import React from 'react';

import { DevScenarioBar, type DevPill } from '@/components';
import { useNotificationsDevStore, type NotificationsScenario } from '../devScenario';

const SCENARIOS: { value: NotificationsScenario; label: string }[] = [
  { value: 'main', label: 'Main' },
  { value: 'setup', label: 'Wallet setup' },
  { value: 'empty', label: 'Empty' },
];

/** DEV-ONLY: flip Notifications between the design's states (9.1 / 9.1a / 9.2). */
export function NotificationDevBar() {
  const scenario = useNotificationsDevStore(s => s.scenario);
  const set = useNotificationsDevStore(s => s.set);

  const pills: DevPill[] = SCENARIOS.map(s => ({
    key: s.value,
    label: s.label,
    active: scenario === s.value,
    onPress: () => set({ scenario: s.value }),
  }));

  return <DevScenarioBar pills={pills} />;
}
