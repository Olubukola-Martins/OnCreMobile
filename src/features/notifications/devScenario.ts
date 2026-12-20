import { create } from 'zustand';

/**
 * DEV-ONLY switches so every Notifications state in the design is reachable
 * without a backend. Separate from Home/Wallet so the tabs can differ.
 */
export type NotificationsScenario = 'main' | 'empty' | 'setup';

type NotificationsDevState = {
  scenario: NotificationsScenario;
  set: (patch: Partial<Omit<NotificationsDevState, 'set'>>) => void;
};

export const useNotificationsDevStore = create<NotificationsDevState>(set => ({
  scenario: 'main',
  set: patch => set(patch),
}));

export const notificationsDev = () => useNotificationsDevStore.getState();
