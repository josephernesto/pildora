import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { AppButton } from "../../src/components/AppButton";
import { SectionCard } from "../../src/components/SectionCard";
import { queries } from "../../src/database/queries";
import { getCurrentTreatmentDay } from "../../src/features/pills/pillCalculations";
import { pillService } from "../../src/features/pills/pillService";
import { COLORS } from "../../src/styles/colors";

export default function HomeScreen() {
  const plan = queries.getActivePlan();
  const logs = queries.logs();
  const today = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((x) => x.scheduled_date === today);
  const status = todayLog?.status ?? "pending";

  const monthly = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    const monthLogs = logs.filter((x) => x.scheduled_date.startsWith(month));
    const ok = monthLogs.filter((x) => x.status === "taken" || x.status === "taken_late").length;
    return monthLogs.length ? Math.round((ok / monthLogs.length) * 100) : 0;
  }, [logs]);

  if (!plan) return <View style={styles.wrap}><Text>No hay plan activo</Text></View>;
  const cycleId = queries.latestCycleId(plan.id);

  return (
    <View style={styles.wrap}>
      <SectionCard title={plan.pill_name}>
        <Text>Dia actual: {getCurrentTreatmentDay(plan.start_date)}</Text>
        <Text>Hora programada: {plan.reminder_time}</Text>
        <Text>Estado de hoy: {status}</Text>
      </SectionCard>
      <AppButton label="Si, ya la tome" onPress={() => pillService.markToday(plan.id, cycleId, plan.reminder_time, "yes")} />
      <AppButton label="No la tome" onPress={() => pillService.markToday(plan.id, cycleId, plan.reminder_time, "no")} secondary />
      <AppButton label="Posponer 10 minutos" onPress={() => pillService.markToday(plan.id, cycleId, plan.reminder_time, "snooze")} secondary />
      <SectionCard title="Cumplimiento"><Text>{monthly}% mensual</Text></SectionCard>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { flex: 1, backgroundColor: COLORS.background, padding: 16 } });
