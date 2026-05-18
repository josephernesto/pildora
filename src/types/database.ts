export type AppSettings = { first_launch_completed: number; notifications_enabled: number };
export type PillPlan = { id: number; pill_name: string; pack_type: "28_days" | "21_days"; active_pills: number; placebo_pills: number; rest_days: number; start_date: string; reminder_time: string; is_active: number; };
export type PillLog = { id: number; scheduled_date: string; scheduled_time: string; taken_at?: string | null; status: string; notes?: string | null; };
