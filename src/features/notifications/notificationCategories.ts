import * as Notifications from "expo-notifications";
import { NOTIFICATION_CATEGORY_ID } from "../../lib/constants";

export const setupNotificationCategories = async () => {
  await Notifications.setNotificationCategoryAsync(NOTIFICATION_CATEGORY_ID, [
    { identifier: "yes", buttonTitle: "Sí" },
    { identifier: "no", buttonTitle: "No" },
    { identifier: "snooze", buttonTitle: "Posponer" },
  ]);
};
