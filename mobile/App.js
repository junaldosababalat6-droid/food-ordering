import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { AppProvider, useApp } from "./src/AppContext";
import { MenuScreen } from "./src/screens/MenuScreen";
import { AiScreen } from "./src/screens/AiScreen";
import { CartScreen } from "./src/screens/CartScreen";
import { CheckoutScreen } from "./src/screens/CheckoutScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";
import { AdminScreen } from "./src/screens/AdminScreen";
import { colors } from "./src/theme";

const TABS = [
  { id: "menu", labelKey: "tabMenu", icon: "🍽" },
  { id: "ai", labelKey: "tabAi", icon: "✨" },
  { id: "cart", labelKey: "tabCart", icon: "🛒" },
  { id: "orders", labelKey: "tabOrders", icon: "📦" },
];

function AppShell() {
  const { cartCount, t, language, setLanguage } = useApp();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState("menu");
  const [checkout, setCheckout] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  if (checkout) {
    return (
      <View style={[styles.safe, { paddingTop: insets.top }]}>
        <StatusBar style="dark" />
        <CheckoutScreen onBack={() => setCheckout(false)} onDone={() => { setCheckout(false); setTab("orders"); }} />
      </View>
    );
  }

  if (adminOpen) {
    return (
      <View style={[styles.safe, { paddingTop: insets.top }]}>
        <StatusBar style="dark" />
        <AdminScreen onClose={() => setAdminOpen(false)} />
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <StatusBar style="dark" />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>
            <Text style={styles.headerTitleA}>Kuliner</Text>
            <Text style={styles.headerTitleB}>Kita</Text>
          </Text>
          <View style={styles.headerActions}>
            <View style={styles.langSwitch}>
              {["en", "id"].map((lng) => {
                const active = language === lng;
                return (
                  <Pressable
                    key={lng}
                    style={[styles.langOpt, active && styles.langOptActive]}
                    onPress={() => setLanguage(lng)}
                  >
                    <Text style={[styles.langText, active && styles.langTextActive]}>
                      {lng.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable style={styles.adminBtn} onPress={() => setAdminOpen(true)}>
              <Text style={styles.adminBtnText}>🛡️ {t.admin}</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {tab === "menu" && <MenuScreen />}
        {tab === "ai" && <AiScreen />}
        {tab === "cart" && <CartScreen onCheckout={() => setCheckout(true)} />}
        {tab === "orders" && <OrdersScreen />}
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable key={t.id} style={styles.tab} onPress={() => setTab(t.id)}>
              <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
                <Text style={styles.tabIcon}>{t.icon}</Text>
                {t.id === "cart" && cartCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{cartCount > 9 ? "9+" : cartCount}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t[t.labelKey]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  headerTitleA: { color: colors.accent },
  headerTitleB: { color: colors.accentDark },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  langSwitch: {
    flexDirection: "row",
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    padding: 2,
  },
  langOpt: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  langOptActive: { backgroundColor: colors.accent },
  langText: { fontSize: 11, fontWeight: "800", color: colors.textMuted },
  langTextActive: { color: "#fff" },
  adminBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
  },
  adminBtnText: { color: colors.accent, fontWeight: "700", fontSize: 13 },
  body: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: "center" },
  tabIconWrap: {
    width: 44,
    height: 30,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconWrapActive: { backgroundColor: colors.accentSoft },
  tabIcon: { fontSize: 20, lineHeight: 24 },
  tabLabel: { fontSize: 11, marginTop: 3, color: colors.textMuted, fontWeight: "600" },
  tabLabelActive: { color: colors.accent, fontWeight: "800" },
  badge: {
    position: "absolute",
    top: -4,
    right: -2,
    backgroundColor: colors.danger,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
});