import React from 'react';

import { DevScenarioBar, type DevPill } from '@/components';
import { useSessionStore } from '@/store/session';
import {
  useWalletDevStore,
  type PayoutScenario,
  type SendOutcome,
  type WalletScenario,
  type WithdrawOutcome,
} from '../devScenario';

const SCENARIOS: WalletScenario[] = ['main', 'empty', 'stale', 'pending', 'restricted', 'frozen'];
const SEND: SendOutcome[] = ['sent', 'failed', 'slow'];
const WITHDRAW: WithdrawOutcome[] = ['paid', 'processing', 'failed'];
const PAYOUT: PayoutScenario[] = ['ready', 'cooling', 'none'];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** DEV-ONLY: flip the Wallet tab and its flows between the design's states. */
export function WalletDevBar() {
  const dev = useWalletDevStore();
  const balanceVisible = useSessionStore(s => s.balanceVisible);
  const toggleBalanceVisible = useSessionStore(s => s.toggleBalanceVisible);

  const group = <T extends string>(prefix: string, values: T[], current: T, key: keyof typeof dev): DevPill[] =>
    values.map(v => ({
      key: `${prefix}-${v}`,
      label: prefix ? `${prefix}: ${cap(v)}` : cap(v),
      active: current === v,
      onPress: () => dev.set({ [key]: v }),
    }));

  return (
    <DevScenarioBar
      pills={[
        ...group('', SCENARIOS, dev.scenario, 'scenario'),
        {
          key: 'hide',
          label: balanceVisible ? 'Hide ₦' : 'Shown ✕',
          active: !balanceVisible,
          onPress: toggleBalanceVisible,
        },
        ...group('Send', SEND, dev.sendOutcome, 'sendOutcome'),
        ...group('W/d', WITHDRAW, dev.withdrawOutcome, 'withdrawOutcome'),
        ...group('Payout', PAYOUT, dev.payout, 'payout'),
      ]}
    />
  );
}
