import { first, run } from "../../database/database";
import { nowIso } from "../../lib/date";
import { calculatePrediction } from "./menstrualCalculations";

export const menstrualService = {
  saveProfile: (lastPeriodStart: string, cycleLength: number, periodLength: number, lutealLength = 14) => {
    run("INSERT INTO menstrual_profile (last_period_start, average_cycle_length, average_period_length, luteal_phase_length, prediction_enabled, hormonal_contraceptive_mode, created_at, updated_at) VALUES (?,?,?,?,1,1,?,?)", [lastPeriodStart, cycleLength, periodLength, lutealLength, nowIso(), nowIso()]);
    const prediction = calculatePrediction(lastPeriodStart, cycleLength, periodLength, lutealLength);
    run("INSERT INTO menstrual_predictions (predicted_period_start, predicted_period_end, predicted_ovulation_date, predicted_luteal_start, predicted_luteal_end, cycle_reference_start, created_at) VALUES (?,?,?,?,?,?,?)", [prediction.predicted_period_start, prediction.predicted_period_end, prediction.predicted_ovulation_date, prediction.predicted_luteal_start, prediction.predicted_luteal_end, prediction.cycle_reference_start, nowIso()]);
  },
  latestProfile: () => first<{
    last_period_start: string;
    average_cycle_length: number;
    average_period_length: number;
    luteal_phase_length: number;
  }>("SELECT * FROM menstrual_profile ORDER BY id DESC LIMIT 1"),
  latestPrediction: () => first<any>("SELECT * FROM menstrual_predictions ORDER BY id DESC LIMIT 1"),
};
