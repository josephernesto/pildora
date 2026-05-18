import * as Notifications from "expo-notifications";

export const getNotificationPermissionStatus = async () => {
  const current = await Notifications.getPermissionsAsync();
  return current.granted;
};

export const askNotificationPermissions = async () => {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const request = await Notifications.requestPermissionsAsync();
  return request.granted;
};
