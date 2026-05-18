import { format } from "date-fns";

export const toISODate = (date: Date) => format(date, "yyyy-MM-dd");
export const toTime = (date: Date) => format(date, "HH:mm");
export const nowIso = () => new Date().toISOString();
