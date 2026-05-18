import { addDays, addMonths, format, parseISO, subDays } from "date-fns";

export const calculatePrediction = (lastPeriodStart: string, cycleLen: number, periodLen: number, lutealLen: number) => {
  const start = parseISO(lastPeriodStart);
  const nextPeriodStart = addDays(start, cycleLen);
  const nextPeriodEnd = addDays(nextPeriodStart, periodLen - 1);
  const ovulation = subDays(nextPeriodStart, lutealLen);
  const lutealStart = addDays(ovulation, 1);
  const lutealEnd = subDays(nextPeriodStart, 1);

  return {
    predicted_period_start: format(nextPeriodStart, "yyyy-MM-dd"),
    predicted_period_end: format(nextPeriodEnd, "yyyy-MM-dd"),
    predicted_ovulation_date: format(ovulation, "yyyy-MM-dd"),
    predicted_luteal_start: format(lutealStart, "yyyy-MM-dd"),
    predicted_luteal_end: format(lutealEnd, "yyyy-MM-dd"),
    cycle_reference_start: format(addMonths(start, 1), "yyyy-MM-dd"),
  };
};
