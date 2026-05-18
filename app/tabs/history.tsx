import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { queries } from "../../src/database/queries";
import { COLORS } from "../../src/styles/colors";

const statusColor: Record<string, string> = {
  taken: "#43A047",
  taken_late: "#FBC02D",
  missed: "#E53935",
  pending: "#BDBDBD",
  no_response: "#9E9E9E",
};

export default function HistoryScreen() {
  const plan = queries.getActivePlan();
  const logs = queries.logs();
  const [date, setDate] = useState("");

  const filtered = useMemo(() => {
    if (!date.trim()) return logs;
    return logs.filter((l) => l.scheduled_date.includes(date.trim()));
  }, [logs, date]);

  const cycleTotal = (plan?.active_pills ?? 21) + (plan?.placebo_pills ?? 0) + (plan?.rest_days ?? 0);

  const getPillNumber = (scheduledDate: string) => {
    if (!plan) return "-";
    const d1 = new Date(plan.start_date).getTime();
    const d2 = new Date(scheduledDate).getTime();
    const day = Math.floor((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    if (day < 1 || cycleTotal < 1) return "-";
    return String(((day - 1) % cycleTotal) + 1);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Historial</Text>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} />
        <TextInput value={date} onChangeText={setDate} placeholder="Buscar fecha: 2026-05" placeholderTextColor="#8C8C8C" style={styles.input} />
      </View>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-clear-outline" size={30} color={COLORS.secondary} />
          <Text style={styles.emptyText}>No hay registros para esa fecha.</Text>
        </View>
      ) : (
        filtered.map((l) => (
          <View key={l.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.date}>{l.scheduled_date}</Text>
                <Text style={styles.sub}>Pastilla #{getPillNumber(l.scheduled_date)} | {plan?.pill_name ?? "Mi pildora"}</Text>
              </View>
              <View style={[styles.statusDot, { backgroundColor: statusColor[l.status] ?? "#BDBDBD" }]} />
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="alarm-outline" size={17} color={COLORS.primary} />
              <Text style={styles.detail}>Programada: {l.scheduled_time}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="checkmark-done-outline" size={17} color={COLORS.primary} />
              <Text style={styles.detail}>Real: {l.taken_at ?? "-"}</Text>
            </View>
            <Text style={styles.statusText}>Estado: {l.status}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 28 },
  title: { fontSize: 26, color: COLORS.primary, fontWeight: "800", marginBottom: 12 },
  searchBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FFFFFF", borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, marginBottom: 12 },
  input: { flex: 1, paddingVertical: 12, color: COLORS.textPrimary },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  date: { color: COLORS.textPrimary, fontSize: 16, fontWeight: "800" },
  sub: { color: COLORS.textSecondary, marginTop: 2 },
  statusDot: { width: 16, height: 16, borderRadius: 16 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  detail: { color: COLORS.textSecondary },
  statusText: { color: COLORS.primary, fontWeight: "800", marginTop: 8 },
  empty: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, borderWidth: 1, borderColor: COLORS.border },
  emptyText: { color: COLORS.textSecondary, marginTop: 8, fontWeight: "700" },
});
