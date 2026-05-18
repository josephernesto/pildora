import { all, first, run } from "./database";
import { nowIso } from "../lib/date";
import { PillLog, PillPlan } from "../types/database";

export const queries = {
  getSettings: () => first<{ first_launch_completed: number }>("SELECT first_launch_completed FROM app_settings LIMIT 1"),
  setFirstLaunchCompleted: () => run("UPDATE app_settings SET first_launch_completed=1, updated_at=?", [nowIso()]),
  getActivePlan: () => first<PillPlan>("SELECT * FROM pill_plans WHERE is_active=1 ORDER BY id DESC LIMIT 1"),
  createPlan: (payload: Omit<PillPlan, "id" | "is_active">) => run(
    "INSERT INTO pill_plans (pill_name, pack_type, active_pills, placebo_pills, rest_days, start_date, reminder_time, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?,1,?,?)",
    [payload.pill_name, payload.pack_type, payload.active_pills, payload.placebo_pills, payload.rest_days, payload.start_date, payload.reminder_time, nowIso(), nowIso()]
  ),
  createCycle: (pillPlanId: number, startDate: string) => run("INSERT INTO pill_cycles (pill_plan_id, cycle_number, start_date, status, created_at, updated_at) VALUES (?,?,?,'active',?,?)", [pillPlanId, 1, startDate, nowIso(), nowIso()]),
  createNotificationSettings: (pillPlanId: number, reminderTime: string, enabled: number) =>
    run(
      "INSERT INTO notification_settings (pill_plan_id, enabled, reminder_time, sound_enabled, vibration_enabled, snooze_minutes, notification_channel_id, created_at, updated_at) VALUES (?,?,?,?,?,?, 'recordatorio_pastilla', ?,?)",
      [pillPlanId, enabled, reminderTime, 1, 1, 10, nowIso(), nowIso()]
    ),
  updateNotificationSettings: (pillPlanId: number, reminderTime: string, enabled: number) =>
    run(
      "UPDATE notification_settings SET enabled=?, reminder_time=?, updated_at=? WHERE pill_plan_id=?",
      [enabled, reminderTime, nowIso(), pillPlanId]
    ),
  createNotificationEvent: (
    pillPlanId: number,
    scheduledFor: string,
    actionTaken: "yes" | "no" | "snooze" | "opened" | "none",
    responseAt: string | null,
    expoNotificationId: string | null
  ) =>
    run(
      "INSERT INTO notification_events (pill_plan_id, scheduled_for, delivered_at, action_taken, response_at, expo_notification_id, created_at) VALUES (?,?,?,?,?,?,?)",
      [pillPlanId, scheduledFor, null, actionTaken, responseAt, expoNotificationId, nowIso()]
    ),
  latestCycleId: (pillPlanId: number) => first<{ id: number }>("SELECT id FROM pill_cycles WHERE pill_plan_id=? ORDER BY id DESC LIMIT 1", [pillPlanId])?.id ?? 1,
  upsertDailyLog: (pillPlanId: number, cycleId: number, scheduledDate: string, scheduledTime: string, status: string, source: string, takenAt: string | null, notes = "") => run(
    "INSERT INTO pill_intake_logs (pill_plan_id, pill_cycle_id, scheduled_date, scheduled_time, status, source, taken_at, notes, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(pill_plan_id, scheduled_date) DO UPDATE SET status=excluded.status, source=excluded.source, taken_at=excluded.taken_at, notes=excluded.notes, updated_at=excluded.updated_at",
    [pillPlanId, cycleId, scheduledDate, scheduledTime, status, source, takenAt, notes, nowIso(), nowIso()]
  ),
  resetDailyLog: (pillPlanId: number, scheduledDate: string) =>
    run("DELETE FROM pill_intake_logs WHERE pill_plan_id=? AND scheduled_date=?", [pillPlanId, scheduledDate]),
  logs: () => all<PillLog>("SELECT * FROM pill_intake_logs ORDER BY scheduled_date DESC"),
  updatePillName: (planId: number, pillName: string) =>
    run("UPDATE pill_plans SET pill_name=?, updated_at=? WHERE id=?", [pillName, nowIso(), planId]),
  updateReminderTime: (planId: number, reminderTime: string) =>
    run("UPDATE pill_plans SET reminder_time=?, updated_at=? WHERE id=?", [reminderTime, nowIso(), planId]),
};
