import { Pressable, Text, StyleSheet } from "react-native";
import { COLORS } from "../styles/colors";

export const AppButton = ({ label, onPress, secondary = false }: { label: string; onPress: () => void; secondary?: boolean }) => (
  <Pressable onPress={onPress} style={[styles.btn, secondary && styles.secondary]}>
    <Text style={[styles.text, secondary && styles.secondaryText]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  btn: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 14, marginTop: 8, alignItems: "center" },
  text: { color: "white", fontWeight: "700" },
  secondary: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.primary },
  secondaryText: { color: COLORS.primary },
});
