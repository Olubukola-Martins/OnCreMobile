import type { ActionTileItem } from '@/components/ActionTiles';

/** Home's hero actions use the shared <ActionTiles> (src/components). */
export { ActionTiles } from '@/components/ActionTiles';
export type HomeAction = ActionTileItem;

export const DEFAULT_ACTIONS: Omit<HomeAction, 'onPress'>[] = [
  { key: 'add-debt', label: 'Add debt', icon: 'plus', primary: true },
  { key: 'give-credit', label: 'Give credit', icon: 'store' },
  { key: 'fund', label: 'Fund', icon: 'wallet' },
  { key: 'send', label: 'Send', icon: 'arrow-left-right' },
];
