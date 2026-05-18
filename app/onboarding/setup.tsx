import { useState } from "react";
import { ScrollView, Text, TextInput, View, StyleSheet, Switch } from "react-native";
import { router } from "expo-router";
import { AppButton } from "../../src/components/AppButton";
import { COLORS } from "../../src/styles/colors";
import { queries } from "../../src/database/queries";
import { notificationService } from "../../src/features/notifications/notificationService";
import { menstrualService } from "../../src/features/menstrual/menstrualService";
import { MEDICAL_DISCLAIMER } from "../../src/lib/constants";

export default function Setup() {
  const [pillName, setPillName] = useState("Mi pildora");
  const [packType, setPackType] = useState<"28_days" | "21_days">("28_days");
  const [startDate, setStartDate] = useState("2026-05-17");
  const [time, setTime] = useState("21:00");
  const [active, setActive] = useState("21");
  const [placebo, setPlacebo] = useState("7");
  const [rest, setRest] = useState("0");
  const [lastPeriod, setLastPeriod] = useState("2026-05-01");
  const [cycleLen, setCycleLen] = useState("28");
  const [periodLen, setPeriodLen] = useState("5");
  const [notify, setNotify] = useState(true);

  const save = async () => {
    const plan = queries.createPlan({ pill_name: pillName, pack_type: packType, active_pills: Number(active), placebo_pills: Number(placebo), rest_days: Number(rest), start_date: startDate, reminder_time: time });
    const planId = Number(plan.lastInsertRowId);
    queries.createCycle(planId, startDate);
    queries.createNotificationSettings(planId, time, notify ? 1 : 0);
    menstrualService.saveProfile(lastPeriod, Number(cycleLen), Number(periodLen));
    queries.setFirstLaunchCompleted();
    if (notify) await notificationService.setup(time);
    router.replace("/tabs/home");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Configuracion inicial</Text>
      {[ ["Nombre de la pastilla", pillName, setPillName], ["Fecha inicio (YYYY-MM-DD)", startDate, setStartDate], ["Hora (HH:mm)", time, setTime], ["Pastillas activas", active, setActive], ["Placebo", placebo, setPlacebo], ["Dias descanso", rest, setRest], ["Ultima menstruacion", lastPeriod, setLastPeriod], ["Duracion ciclo", cycleLen, setCycleLen], ["Duracion menstruacion", periodLen, setPeriodLen] ].map(([label, value, setValue]: any) => (
        <View key={label}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={setValue} style={styles.input} /></View>
      ))}
      <Text style={styles.label}>Tipo de tratamiento</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <AppButton label="28 dias" onPress={() => setPackType("28_days")} secondary={packType !== "28_days"} />
        <AppButton label="21 dias" onPress={() => setPackType("21_days")} secondary={packType !== "21_days"} />
      </View>
      <View style={styles.row}><Text>Notificaciones</Text><Switch value={notify} onValueChange={setNotify} /></View>
      <Text style={styles.disclaimer}>{MEDICAL_DISCLAIMER}</Text>
      <AppButton label="Guardar y continuar" onPress={save} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: COLORS.background }, title: { fontSize: 24, fontWeight: "700", color: COLORS.primary, marginBottom: 12 }, label: { color: COLORS.textPrimary, marginTop: 10 }, input: { backgroundColor: "white", borderRadius: 12, borderColor: COLORS.border, borderWidth: 1, padding: 12 }, row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 12 }, disclaimer: { color: COLORS.textSecondary, marginTop: 14 } });
