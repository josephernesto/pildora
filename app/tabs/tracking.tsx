import { View, Text, StyleSheet } from "react-native";
import { trackingService } from "../../src/features/tracking/trackingService";
import { COLORS } from "../../src/styles/colors";
import { AppButton } from "../../src/components/AppButton";

export default function TrackingScreen() {
  const s = trackingService.summary();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Seguimiento</Text>
      <Text>Dias registrados: {s.total}</Text>
      <Text>Dias tomados: {s.taken}</Text>
      <Text>Dias no tomados: {s.missed}</Text>
      <Text>Dias tomados tarde: {s.late}</Text>
      <Text>Porcentaje semanal: {s.weekly}%</Text>
      <Text>Porcentaje mensual: {s.monthly}%</Text>
      <AppButton label="Iniciar nuevo blister" onPress={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { flex: 1, padding: 16, backgroundColor: COLORS.background }, title: { fontSize: 24, fontWeight: "700", color: COLORS.primary, marginBottom: 10 } });
