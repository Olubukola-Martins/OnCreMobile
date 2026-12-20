/**
 * Notifications routes, pushed on the root stack (no tab bar). Params are plain
 * serialisable values.
 */
export type NotificationStackParamList = {
  Notifications: undefined;
  NotificationDetail: { notificationId: string };
  NotificationSettings: undefined;
};
