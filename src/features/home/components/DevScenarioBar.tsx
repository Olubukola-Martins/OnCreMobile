import React from 'react';

import { DevScenarioBar as SharedDevScenarioBar } from '@/components/DevScenarioBar';
import { useDevStore } from '@/store/dev';
import { useSessionStore } from '@/store/session';
import type { HomeScenario } from '../api';

const SCENARIOS: { value: HomeScenario; label: string }[] = [
  { value: 'main', label: 'Main' },
  { value: 'empty', label: 'Empty' },
  { value: 'stale', label: 'Stale' },
  { value: 'pending', label: 'Pending' },
  { value: 'error', label: 'Error' },
];

/** DEV-ONLY: flip Home between the design's states. Gate behind __DEV__. */
export function DevScenarioBar() {
  const scenario = useDevStore(s => s.scenario);
  const setScenario = useDevStore(s => s.setScenario);
  const balanceVisible = useSessionStore(s => s.balanceVisible);
  const toggleBalanceVisible = useSessionStore(s => s.toggleBalanceVisible);

  return (
    <SharedDevScenarioBar
      pills={[
        ...SCENARIOS.map(s => ({
          key: s.value,
          label: s.label,
          active: scenario === s.value,
          onPress: () => setScenario(s.value),
        })),
        {
          key: 'balance',
          label: balanceVisible ? 'Hide ₦' : 'Shown ✕',
          active: !balanceVisible,
          onPress: toggleBalanceVisible,
        },
      ]}
    />
  );
}
