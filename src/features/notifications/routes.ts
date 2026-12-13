import type React from 'react';

import type { NotificationStackParamList } from './navigation';
import { NotificationDetailScreen } from './screens/NotificationDetailScreen';
import { NotificationSettingsScreen } from './screens/NotificationSettingsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';

type RouteDef = {
  component: React.ComponentType<any>;
  gestureEnabled?: boolean;
};

/** Every notifications route, registered on the root stack by RootNavigator. */
export const notificationScreens: Record<keyof NotificationStackParamList, RouteDef> = {
  Notifications: { component: NotificationsScreen },
  NotificationDetail: { component: NotificationDetailScreen },
  NotificationSettings: { component: NotificationSettingsScreen },
};
