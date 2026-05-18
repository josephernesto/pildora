import { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../styles/colors";

export const SectionCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.card}><Text style={styles.title}>{title}</Text>{children}</View>
);

const styles = StyleSheet.create({ card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginVertical: 8 }, title: { color: COLORS.textPrimary, fontWeight: "700", marginBottom: 8 } });
