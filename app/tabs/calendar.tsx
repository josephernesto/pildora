import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  parseISO,
  startOfMonth,
} from "date-fns";
import { es } from "date-fns/locale";
import { queries } from "../../src/database/queries";
import { menstrualService } from "../../src/features/menstrual/menstrualService";
import { MENSTRUAL_DISCLAIMER } from "../../src/lib/constants";
import { pillService } from "../../src/features/pills/pillService";
import { getNotificationPermissionStatus } from "../../src/features/notifications/notificationPermissions";
import { notificationService } from "../../src/features/notifications/notificationService";

const weekDays = ["D", "L", "M", "M", "J", "V", "S"];

const dotByStatus: Record<string, string> = {
  taken: "#43A047",
  taken_late: "#FBC02D",
  missed: "#E53935",
  pending: "#C7B7D0",
  no_response: "#A797B0",
};

type PeriodWindow = {
  start: Date;
  end: Date;
};

const isBetween = (day: Date, start: Date, end: Date) => day >= start && day <= end;

const getPeriodWindows = (monthDate: Date): PeriodWindow[] => {
  const profile = menstrualService.latestProfile();
  if (!profile) return [];

  const windows: PeriodWindow[] = [];
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  let periodStart = parseISO(profile.last_period_start);
  const cycleLength = profile.average_cycle_length || 28;
  const periodLength = profile.average_period_length || 5;

  while (addDays(periodStart, periodLength - 1) < monthStart) {
    periodStart = addDays(periodStart, cycleLength);
  }

  while (periodStart <= monthEnd) {
    const periodEnd = addDays(periodStart, periodLength - 1);
    windows.push({ start: periodStart, end: periodEnd });
    periodStart = addDays(periodStart, cycleLength);
  }

  return windows;
};

export default function CalendarScreen() {
  const [refresh, setRefresh] = useState(0);
  const [visibleMonth, setVisibleMonth] = useState(new Date());
  const [notificationsGranted, setNotificationsGranted] = useState(false);
  const plan = queries.getActivePlan();
  const logs = queries.logs();
  const today = new Date();

  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const firstWeekDay = getDay(monthStart);
  const leadingBlanks = useMemo(() => Array.from({ length: firstWeekDay }), [firstWeekDay, refresh]);
  const periodWindows = getPeriodWindows(visibleMonth);

  const todayIso = format(today, "yyyy-MM-dd");
  const todayLog = logs.find((l) => l.scheduled_date === todayIso);
  const todayStatus = todayLog?.status ?? "pending";
  const cycleTotal = (plan?.active_pills ?? 21) + (plan?.placebo_pills ?? 0) + (plan?.rest_days ?? 0);
  const dayIndex = plan ? Math.max(1, Math.floor((today.getTime() - parseISO(plan.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1) : 1;
  const pillNumber = cycleTotal > 0 ? ((dayIndex - 1) % cycleTotal) + 1 : dayIndex;
  const nextPeriod = periodWindows.find((window) => window.end >= today) ?? getPeriodWindows(addMonths(visibleMonth, 1))[0];

  useFocusEffect(
    useCallback(() => {
      setRefresh((x) => x + 1);
    }, [])
  );

  useEffect(() => {
    getNotificationPermissionStatus().then(setNotificationsGranted);
  }, [refresh]);

  const openDay = (iso: string) => {
    const log = logs.find((l) => l.scheduled_date === iso);
    router.push({
      pathname: "/modal/day-detail",
      params: {
        date: iso,
        status: log?.status ?? "sin_registro",
        scheduled: log?.scheduled_time ?? "--:--",
        takenAt: log?.taken_at ?? "-",
      },
    });
  };

  const onMark = (answer: "yes" | "no") => {
    if (!plan) return;
    const cycleId = queries.latestCycleId(plan.id);
    pillService.markToday(plan.id, cycleId, plan.reminder_time, answer);
    setRefresh((x) => x + 1);
  };

  const enableNotifications = async () => {
    if (!plan) return;
    const granted = await notificationService.setup(plan.reminder_time);
    setNotificationsGranted(granted);
  };

  const resetToday = () => {
    if (!plan) return;
    queries.resetDailyLog(plan.id, todayIso);
    setRefresh((x) => x + 1);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {!notificationsGranted && (
        <View style={styles.permissionCard}>
          <View style={styles.permissionIcon}>
            <Ionicons name="notifications" size={22} color="#E75480" />
          </View>
          <View style={styles.permissionTextWrap}>
            <Text style={styles.permissionTitle}>Activa la alarma diaria</Text>
            <Text style={styles.permissionText}>La app requiere permiso para notificarte y sonar a la hora de tu pastilla.</Text>
          </View>
          <Pressable style={styles.permissionButton} onPress={enableNotifications}>
            <Text style={styles.permissionButtonText}>Permitir</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.hero}>
        <View>
          <Text style={styles.heroLabel}>Recordatorio de hoy</Text>
          <Text style={styles.pillName}>{plan?.pill_name ?? "Mi pildora"}</Text>
          <Text style={styles.heroMeta}>Dia del tratamiento: {dayIndex}</Text>
          <Text style={styles.heroMeta}>Pastilla #{pillNumber} | Hora indicada: {plan?.reminder_time ?? "21:00"}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: dotByStatus[todayStatus] ?? "#C7B7D0" }]}>
          <Text style={styles.statusText}>{todayStatus}</Text>
        </View>
      </View>

      <View style={styles.actionPanel}>
        <Pressable style={[styles.actionBtn, styles.okBtn]} onPress={() => onMark("yes")}>
          <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={styles.actionText}>Si la tome</Text>
        </Pressable>
        <Pressable style={[styles.actionBtn, styles.noBtn]} onPress={() => onMark("no")}>
          <Ionicons name="close-circle" size={22} color="#FFFFFF" />
          <Text style={styles.actionText}>No la tome</Text>
        </Pressable>
      </View>

      {todayLog && (
        <Pressable style={styles.resetButton} onPress={resetToday}>
          <Ionicons name="refresh" size={18} color="#E75480" />
          <Text style={styles.resetText}>Reiniciar solo el registro de hoy</Text>
        </Pressable>
      )}

      <View style={styles.calendarCard}>
        <View style={styles.monthRow}>
          <Pressable style={styles.arrowButton} onPress={() => setVisibleMonth((month) => addMonths(month, -1))}>
            <Ionicons name="chevron-back" size={22} color="#F8EDFF" />
          </Pressable>
          <View style={styles.monthCenter}>
            <Text style={styles.monthText}>{format(visibleMonth, "MMMM yyyy", { locale: es })}</Text>
            {nextPeriod && (
              <Text style={styles.forecastText}>
                Sangrado estimado: {format(nextPeriod.start, "d MMM", { locale: es })}
              </Text>
            )}
          </View>
          <Pressable style={styles.arrowButton} onPress={() => setVisibleMonth((month) => addMonths(month, 1))}>
            <Ionicons name="chevron-forward" size={22} color="#F8EDFF" />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {weekDays.map((day, idx) => <Text key={`${day}-${idx}`} style={styles.weekText}>{day}</Text>)}
        </View>

        <View style={styles.daysGrid}>
          {leadingBlanks.map((_, idx) => <View key={`blank-${idx}`} style={styles.dayCell} />)}
          {monthDays.map((day) => {
            const iso = format(day, "yyyy-MM-dd");
            const log = logs.find((l) => l.scheduled_date === iso);
            const inPeriod = periodWindows.some((window) => isBetween(day, window.start, window.end));
            const isToday = isSameDay(day, today);

            return (
              <Pressable key={iso} style={[styles.dayCell, inPeriod && styles.periodBg, isToday && styles.todayBorder]} onPress={() => openDay(iso)}>
                <Text style={[styles.dayNumber, inPeriod && styles.dayNumberOnColor]}>{format(day, "d")}</Text>
                <View style={[styles.statusDot, { backgroundColor: log ? dotByStatus[log.status] ?? "#C7B7D0" : "transparent" }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#43A047" }]} /><Text style={styles.legendText}>Tomo</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#E53935" }]} /><Text style={styles.legendText}>No tomo</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#F48FB1" }]} /><Text style={styles.legendText}>Sangrado</Text></View>
        </View>
      </View>

      <Text style={styles.disclaimer}>{MENSTRUAL_DISCLAIMER}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#29103A" },
  content: { padding: 14, paddingBottom: 28 },
  permissionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  permissionIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#FFF0F5", alignItems: "center", justifyContent: "center" },
  permissionTextWrap: { flex: 1 },
  permissionTitle: { color: "#2D2D2D", fontWeight: "800", fontSize: 14 },
  permissionText: { color: "#666666", fontSize: 12, marginTop: 2, lineHeight: 16 },
  permissionButton: { backgroundColor: "#E75480", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  permissionButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  hero: {
    backgroundColor: "#FFF7FA",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
  },
  heroLabel: { color: "#8D5D9F", fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
  pillName: { color: "#E75480", fontSize: 22, fontWeight: "800", marginTop: 2 },
  heroMeta: { color: "#514456", marginTop: 4, fontSize: 12 },
  statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  actionPanel: { flexDirection: "row", gap: 10, marginVertical: 12 },
  actionBtn: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 },
  okBtn: { backgroundColor: "#43A047" },
  noBtn: { backgroundColor: "#E53935" },
  actionText: { color: "#fff", fontWeight: "800" },
  resetButton: {
    marginBottom: 12,
    borderRadius: 14,
    paddingVertical: 11,
    backgroundColor: "#FFF7FA",
    borderWidth: 1,
    borderColor: "#F0C7D7",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  resetText: { color: "#E75480", fontWeight: "800" },
  calendarCard: { borderRadius: 22, padding: 14, backgroundColor: "#713A8C" },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  arrowButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" },
  monthCenter: { alignItems: "center", flex: 1 },
  monthText: { color: "#F8EDFF", fontSize: 17, fontWeight: "800", textTransform: "capitalize" },
  forecastText: { color: "#F7C7DF", fontSize: 12, marginTop: 3, fontWeight: "700" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  weekText: { color: "#E7D0F4", width: "14.2%", textAlign: "center", fontSize: 12, fontWeight: "700" },
  daysGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  dayCell: { width: "12.9%", aspectRatio: 1, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  periodBg: { backgroundColor: "#F48FB1" },
  todayBorder: { borderWidth: 1.5, borderColor: "#FFFFFF" },
  dayNumber: { color: "#F6E9FF", fontSize: 12, fontWeight: "800" },
  dayNumberOnColor: { color: "#FFFFFF" },
  statusDot: { marginTop: 3, width: 7, height: 7, borderRadius: 7 },
  legend: { marginTop: 16, flexDirection: "row", gap: 12, flexWrap: "wrap" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 9 },
  legendText: { color: "#F4E8FA", fontSize: 12, fontWeight: "700" },
  disclaimer: { color: "#F0D7FF", marginTop: 12, fontSize: 12, lineHeight: 18 },
});
