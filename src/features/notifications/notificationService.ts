import * as Notifications from "expo-notifications";
import { addDays, addMinutes, format } from "date-fns";
import { NOTIFICATION_CATEGORY_ID, NOTIFICATION_CHANNEL_ID } from "../../lib/constants";
import { queries } from "../../database/queries";
import { askNotificationPermissions } from "./notificationPermissions";
import { setupNotificationCategories } from "./notificationCategories";

const ALARM_VIBRATION = [0, 700, 250, 700, 250, 700];
const DAYS_TO_SCHEDULE = 35;

const alarmContent = {
  categoryIdentifier: NOTIFICATION_CATEGORY_ID,
  sound: "pill_alarm.wav",
  priority: Notifications.AndroidNotificationPriority.MAX,
  vibrate: ALARM_VIBRATION,
  sticky: true,
  autoDismiss: false,
};

export const notificationService = {
  requestPermissions: askNotificationPermissions,
  createChannel: async () => {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: "recordatorio_pastilla",
      importance: Notifications.AndroidImportance.MAX,
      sound: "pill_alarm.wav",
      vibrationPattern: ALARM_VIBRATION,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: true,
      enableVibrate: true,
      showBadge: true,
      audioAttributes: {
        usage: Notifications.AndroidAudioUsage.ALARM,
        contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        flags: {
          enforceAudibility: true,
          requestHardwareAudioVideoSynchronization: false,
        },
      },
    });
  },
  scheduleDaily: async (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    const now = new Date();
    const firstAlarm = new Date();
    firstAlarm.setHours(hour, minute, 0, 0);
    if (firstAlarm <= now) {
      firstAlarm.setDate(firstAlarm.getDate() + 1);
    }
    const ids: string[] = [];

    for (let index = 0; index < DAYS_TO_SCHEDULE; index += 1) {
      const date = addDays(firstAlarm, index);

      const scheduledFor = date.toISOString();
      const id = await Notifications.scheduleNotificationAsync({
        identifier: `pill-reminder-${format(date, "yyyy-MM-dd")}`,
        content: {
          ...alarmContent,
          title: "Hora de tomar tu pastilla",
          body: "Marca si ya tomaste tu pildora de hoy.",
          data: { reminderTime: time, scheduledFor },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: NOTIFICATION_CHANNEL_ID },
      });
      ids.push(id);
    }

    return ids;
  },
  cancelAll: () => Notifications.cancelAllScheduledNotificationsAsync(),
  snooze10m: async () => {
    const when = addMinutes(new Date(), 10);
    return Notifications.scheduleNotificationAsync({
      content: {
        ...alarmContent,
        title: "Recordatorio pospuesto",
        body: "Toma tu pildora cuando puedas.",
        data: { snoozedFrom: new Date().toISOString() },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: NOTIFICATION_CHANNEL_ID },
    });
  },
  setup: async (time: string) => {
    const granted = await askNotificationPermissions();
    if (!granted) return false;
    await notificationService.createChannel();
    await setupNotificationCategories();
    await notificationService.cancelAll();
    await notificationService.scheduleDaily(time);
    return true;
  },
  registerAction: async (
    pillPlanId: number,
    action: "yes" | "no" | "snooze" | "opened",
    expoNotificationId: string | null,
    scheduledFor?: string
  ) => {
    const now = new Date();
    const responseAt = now.toISOString();
    const scheduledAt = scheduledFor ?? responseAt;
    const scheduledDate = format(new Date(scheduledAt), "yyyy-MM-dd");
    const cycleId = queries.latestCycleId(pillPlanId);

    if (action === "yes" || action === "no") {
      queries.upsertDailyLog(
        pillPlanId,
        cycleId,
        scheduledDate,
        format(now, "HH:mm"),
        action === "yes" ? "taken" : "missed",
        "notification_action",
        action === "yes" ? responseAt : null
      );
    }

    if (action === "snooze") {
      await notificationService.snooze10m();
    }

    queries.createNotificationEvent(pillPlanId, scheduledAt, action, responseAt, expoNotificationId);
  },
};
