import { toISODate } from "../../lib/date";
import { queries } from "../../database/queries";
import { isLate } from "./pillCalculations";

export const pillService = {
  markToday: (pillPlanId: number, cycleId: number, reminderTime: string, answer: "yes" | "no" | "snooze") => {
    const day = toISODate(new Date());
    if (answer === "snooze") return;
    const status = answer === "yes" ? (isLate(reminderTime) ? "taken_late" : "taken") : "missed";
    queries.upsertDailyLog(pillPlanId, cycleId, day, reminderTime, status, "app_button", answer === "yes" ? new Date().toISOString() : null);
  },
};
