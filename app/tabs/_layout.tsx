import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#E75480",
        tabBarInactiveTintColor: "#8D7A95",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700", marginBottom: 4 },
        tabBarStyle: {
          height: 68,
          paddingTop: 8,
          backgroundColor: "#FFF7FA",
          borderTopColor: "#EBD4E1",
          borderTopWidth: 1,
        },
      }}
    >
      <Tabs.Screen name="home" options={{ href: null }} />
      <Tabs.Screen name="tracking" options={{ href: null }} />
      <Tabs.Screen
        name="calendar"
        options={{
          title: "Calendario",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "calendar" : "calendar-outline"} size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "Historial",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "time" : "time-outline"} size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Ajustes",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "settings" : "settings-outline"} size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
