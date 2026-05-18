import { useState } from "react";
import { Alert, ScrollView, Switch, Text, TextInput, StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { COLORS } from "../../src/styles/colors";
import { queries } from "../../src/database/queries";
import { notificationService } from "../../src/features/notifications/notificationService";
import { trackingService } from "../../src/features/tracking/trackingService";
import { AppButton } from "../../src/components/AppButton";
import { run } from "../../src/database/database";

export default function SettingsScreen() {
  const plan = queries.getActivePlan();
  const summary = trackingService.summary();
  const [pillName, setPillName] = useState(plan?.pill_name ?? "");
  const [time, setTime] = useState(plan?.reminder_time ?? "21:00");
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const apply = () => {
    if (saving) return;
    setSaving(true);
    if (plan) {
      queries.updatePillName(plan.id, pillName);
      queries.updateReminderTime(plan.id, time);
      queries.updateNotificationSettings(plan.id, time, enabled ? 1 : 0);
    }

    if (enabled) {
      Alert.alert("Guardado", "Pastilla y recordatorio actualizados");
      notificationService.setup(time).finally(() => setSaving(false));
    } else {
      Alert.alert("Guardado", "Notificaciones desactivadas");
      notificationService.cancelAll().finally(() => setSaving(false));
    }
  };

  const wipeData = () => Alert.alert("Confirmar", "Borrar todos los datos locales", [
    { text: "Cancelar", style: "cancel" },
    {
      text: "Borrar", style: "destructive", onPress: () => {
        const tables = ["pill_intake_logs", "pill_cycles", "pill_plans", "notification_events", "notification_settings", "menstrual_profile", "menstrual_predictions", "symptoms_notes"];
        tables.forEach((t) => run(`DELETE FROM ${t}`));
        run("UPDATE app_settings SET first_launch_completed=0, updated_at=datetime('now')");
        Alert.alert("Listo", "Datos locales eliminados.");
      },
    },
  ]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Ajustes</Text>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Ionicons name="analytics-outline" size={22} color={COLORS.primary} />
          <Text style={styles.panelTitle}>Seguimiento</Text>
        </View>
        <View style={styles.statsGrid}>
          <Stat label="Tomadas" value={summary.taken} color="#43A047" />
          <Stat label="No tomadas" value={summary.missed} color="#E53935" />
          <Stat label="Tarde" value={summary.late} color="#FBC02D" />
          <Stat label="Mensual" value={`${summary.monthly}%`} color={COLORS.secondary} />
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Ionicons name="medical-outline" size={22} color={COLORS.primary} />
          <Text style={styles.panelTitle}>Tratamiento</Text>
        </View>
        <Text style={styles.label}>Nombre de pastilla</Text>
        <TextInput value={pillName} onChangeText={setPillName} style={styles.input} placeholder="Nombre de pastilla" placeholderTextColor="#8A7E86" selectionColor={COLORS.primary} />
        <Text style={styles.label}>Hora recordatorio</Text>
        <TextInput value={time} onChangeText={setTime} style={styles.input} placeholder="21:00" placeholderTextColor="#8A7E86" selectionColor={COLORS.primary} />
        <View style={styles.row}>
          <View style={styles.switchLabel}>
            <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
            <Text style={styles.rowText}>Notificaciones</Text>
          </View>
          <Switch value={enabled} onValueChange={setEnabled} />
        </View>
        <AppButton label={saving ? "Guardando..." : "Guardar cambios"} onPress={apply} />
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Ionicons name="trash-outline" size={22} color="#E53935" />
          <Text style={styles.panelTitle}>Datos locales</Text>
        </View>
        <AppButton label="Borrar todos los datos locales" onPress={wipeData} secondary />
      </View>
    </ScrollView>
  );
}

const Stat = ({ label, value, color }: { label: string; value: string | number; color: string }) => (
  <View style={styles.stat}>
    <View style={[styles.statIcon, { backgroundColor: color }]} />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 120 },
  title: { fontSize: 26, fontWeight: "800", color: COLORS.primary, marginBottom: 12 },
  panel: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  panelHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  panelTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: "800" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  stat: { width: "48%", backgroundColor: "#FFF7FA", borderRadius: 12, padding: 12 },
  statIcon: { width: 10, height: 10, borderRadius: 10, marginBottom: 8 },
  statValue: { color: COLORS.textPrimary, fontSize: 22, fontWeight: "800" },
  statLabel: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  label: { color: COLORS.textPrimary, marginTop: 10, marginBottom: 6, fontWeight: "700" },
  input: { backgroundColor: "#FFF7FA", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, color: COLORS.textPrimary, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 12 },
  rowText: { color: COLORS.textPrimary, fontWeight: "700" },
  switchLabel: { flexDirection: "row", alignItems: "center", gap: 8 },
});
