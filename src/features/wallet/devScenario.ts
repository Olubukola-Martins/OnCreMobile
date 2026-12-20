import { create } from 'zustand';

/**
 * DEV-ONLY switches so every Wallet state in the design is reachable without
 * a backend. Separate from Home's dev store so the tabs can differ.
 */
export type WalletScenario = 'main' | 'empty' | 'stale' | 'pending' | 'restricted' | 'frozen';
export type SendOutcome = 'sent' | 'failed' | 'slow';
export type WithdrawOutcome = 'processing' | 'paid' | 'failed';
export type PayoutScenario = 'ready' | 'cooling' | 'none';

type WalletDevState = {
  scenario: WalletScenario;
  sendOutcome: SendOutcome;
  withdrawOutcome: WithdrawOutcome;
  payout: PayoutScenario;
  set: (patch: Partial<Omit<WalletDevState, 'set'>>) => void;
};

export const useWalletDevStore = create<WalletDevState>(set => ({
  scenario: 'main',
  sendOutcome: 'sent',
  withdrawOutcome: 'paid',
  payout: 'ready',
  set: patch => set(patch),
}));

export const walletDev = () => useWalletDevStore.getState();
