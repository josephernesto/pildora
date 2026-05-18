import { nowIso } from "../lib/date";
import { first, run } from "./database";

export const runMigrations = () => {
  run(`CREATE TABLE IF NOT EXISTS app_settings (id INTEGER PRIMARY KEY AUTOINCREMENT, first_launch_completed INTEGER DEFAULT 0, notifications_enabled INTEGER DEFAULT 1, created_at TEXT, updated_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS pill_plans (id INTEGER PRIMARY KEY AUTOINCREMENT, pill_name TEXT NOT NULL, pack_type TEXT NOT NULL, active_pills INTEGER NOT NULL, placebo_pills INTEGER DEFAULT 0, rest_days INTEGER DEFAULT 0, start_date TEXT NOT NULL, reminder_time TEXT NOT NULL, timezone TEXT DEFAULT 'America/Lima', is_active INTEGER DEFAULT 1, notifications_enabled INTEGER DEFAULT 1, created_at TEXT, updated_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS pill_cycles (id INTEGER PRIMARY KEY AUTOINCREMENT, pill_plan_id INTEGER NOT NULL, cycle_number INTEGER NOT NULL, start_date TEXT NOT NULL, end_date TEXT, status TEXT DEFAULT 'active', created_at TEXT, updated_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS pill_intake_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, pill_plan_id INTEGER NOT NULL, pill_cycle_id INTEGER NOT NULL, scheduled_date TEXT NOT NULL, scheduled_time TEXT NOT NULL, taken_at TEXT, status TEXT NOT NULL, source TEXT, notes TEXT, created_at TEXT, updated_at TEXT, UNIQUE(pill_plan_id, scheduled_date))`);
  run(`CREATE TABLE IF NOT EXISTS notification_settings (id INTEGER PRIMARY KEY AUTOINCREMENT, pill_plan_id INTEGER NOT NULL, enabled INTEGER DEFAULT 1, reminder_time TEXT NOT NULL, sound_enabled INTEGER DEFAULT 1, vibration_enabled INTEGER DEFAULT 1, snooze_minutes INTEGER DEFAULT 10, notification_channel_id TEXT DEFAULT 'recordatorio_pastilla', created_at TEXT, updated_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS notification_events (id INTEGER PRIMARY KEY AUTOINCREMENT, pill_plan_id INTEGER NOT NULL, scheduled_for TEXT NOT NULL, delivered_at TEXT, action_taken TEXT, response_at TEXT, expo_notification_id TEXT, created_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS menstrual_profile (id INTEGER PRIMARY KEY AUTOINCREMENT, last_period_start TEXT NOT NULL, average_cycle_length INTEGER DEFAULT 28, average_period_length INTEGER DEFAULT 5, luteal_phase_length INTEGER DEFAULT 14, prediction_enabled INTEGER DEFAULT 1, hormonal_contraceptive_mode INTEGER DEFAULT 1, created_at TEXT, updated_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS menstrual_predictions (id INTEGER PRIMARY KEY AUTOINCREMENT, predicted_period_start TEXT, predicted_period_end TEXT, predicted_ovulation_date TEXT, predicted_luteal_start TEXT, predicted_luteal_end TEXT, cycle_reference_start TEXT, created_at TEXT)`);
  run(`CREATE TABLE IF NOT EXISTS symptoms_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, log_date TEXT NOT NULL, mood TEXT, symptoms TEXT, bleeding_level TEXT, notes TEXT, created_at TEXT)`);

  const settings = first<{ id: number }>("SELECT id FROM app_settings LIMIT 1");
  if (!settings) {
    run("INSERT INTO app_settings (first_launch_completed, notifications_enabled, created_at, updated_at) VALUES (0,1,?,?)", [nowIso(), nowIso()]);
  }
};
