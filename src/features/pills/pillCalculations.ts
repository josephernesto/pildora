import { differenceInCalendarDays, parseISO } from "date-fns";

export const getCurrentTreatmentDay = (startDate: string) => differenceInCalendarDays(new Date(), parseISO(startDate)) + 1;
export const isLate = (scheduledTime: string) => {
  const [h, m] = scheduledTime.split(":").map(Number);
  const now = new Date();
  return now.getHours() > h || (now.getHours() === h && now.getMinutes() > m);
};
