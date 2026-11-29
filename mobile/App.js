import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { AppProvider, useApp } from "./src/AppContext";
import { MenuScreen } from "./src/screens/MenuScreen";
import { AiScreen } from "./src/screens/AiScreen";
import { CartScreen } from "./src/screens/CartScreen";
import { CheckoutScreen } from "./src/screens/CheckoutScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";

const ACCENT = "#f97316";
const TABS = [
  { id: "menu", label: "Menu", icon: "🍽" },
  { id: "ai", label: "AI", icon: "✨" },
  { id: "cart", label: "Cart", icon: "🛒" },
  { id: "orders", label: "Orders", icon: "📦" },
];

function AppShell() {
  const { cartCount } = useApp();
  const [tab, setTab] = useState("menu");
  const [checkout, setCheckout] = useState(false);

  if (checkout) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <CheckoutScreen onBack={() => setCheckout(false)} onDone={() => { setCheckout(false); setTab("orders"); }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>KulinerKita</Text>
        <Text style={styles.headerSub}>Scan · Order · Enjoy</Text>
      </View>

      <View style={styles.body}>
        {tab === "menu" && <MenuScreen />}
        {tab === "ai" && <AiScreen />}
        {tab === "cart" && <CartScreen onCheckout={() => setCheckout(true)} />}
        {tab === "orders" && <OrdersScreen />}
      </View>

      <View style={styles.tabBar}>
        {TABS.map((t) => (
          <Pressable key={t.id} style={styles.tab} onPress={() => setTab(t.id)}>
            <Text style={styles.tabIcon}>{t.icon}</Text>
            <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
            {t.id === "cart" && cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f9fafb" },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  headerTitle: { fontSize: 22, fontWeight: "800", color: ACCENT },
  headerSub: { fontSize: 12, color: "#6b7280" },
  body: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    backgroundColor: "#fff",
    paddingVertical: 6,
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 6, position: "relative" },
  tabIcon: { fontSize: 20 },
  tabLabel: { fontSize: 11, marginTop: 2, color: "#6b7280" },
  tabLabelActive: { color: ACCENT, fontWeight: "700" },
  badge: {
    position: "absolute",
    top: 0,
    right: "20%",
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
});