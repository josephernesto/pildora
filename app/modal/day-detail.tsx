import { Stack, useLocalSearchParams } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../../src/styles/colors";

export default function DayDetail() {
  const { date, status, scheduled, takenAt } = useLocalSearchParams<{ date: string; status: string; scheduled: string; takenAt: string }>();
  return (
    <View style={styles.wrap}>
      <Stack.Screen options={{ title: "Detalle del dia", headerShown: true }} />
      <Text>Fecha: {date}</Text>
      <Text>Estado: {status}</Text>
      <Text>Hora programada: {scheduled}</Text>
      <Text>Hora real: {takenAt}</Text>
      <Text>Fase estimada: referencial</Text>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { flex: 1, padding: 16, backgroundColor: COLORS.background } });
