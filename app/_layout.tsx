import { Stack } from "expo-router";
import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import "../src/features/notifications/notificationHandlers";
import { runMigrations } from "../src/database/migrations";
import { notificationService } from "../src/features/notifications/notificationService";
import { queries } from "../src/database/queries";

export default function RootLayout() {
  useEffect(() => {
    runMigrations();
    const sub = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const action = response.actionIdentifier;
      const plan = queries.getActivePlan();
      if (!plan) return;
      const notificationId = response.notification.request.identifier;
      const scheduledFor = response.notification.request.content.data?.scheduledFor as string | undefined;

      if (action === "snooze") {
        await notificationService.registerAction(plan.id, "snooze", notificationId, scheduledFor);
        return;
      }

      if (action === "yes" || action === "no") {
        await notificationService.registerAction(plan.id, action, notificationId, scheduledFor);
        return;
      }

      if (action === Notifications.DEFAULT_ACTION_IDENTIFIER) {
        await notificationService.registerAction(plan.id, "opened", notificationId, scheduledFor);
      }
    });

    return () => sub.remove();
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
