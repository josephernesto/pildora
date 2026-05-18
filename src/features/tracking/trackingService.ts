import { all } from "../../database/database";
import { weeklyAndMonthly } from "./trackingCalculations";

export const trackingService = {
  summary: () => {
    const logs = all<{ status: string }>("SELECT status FROM pill_intake_logs");
    const total = logs.length;
    const taken = logs.filter((x) => x.status === "taken" || x.status === "taken_late").length;
    const missed = logs.filter((x) => x.status === "missed").length;
    const late = logs.filter((x) => x.status === "taken_late").length;
    return { total, taken, missed, late, ...weeklyAndMonthly(taken, total) };
  },
};
