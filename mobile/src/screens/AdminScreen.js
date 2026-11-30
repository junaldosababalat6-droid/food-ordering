import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  adminBootstrapStatus,
  adminLogin,
  adminRegister,
  fetchMenu,
  fetchOrders,
  setMenuAvailability,
  updateOrderStatus,
} from "../api";
import { formatIDR, useApp } from "../AppContext";
import { dishName } from "../i18n";
import { colors, radii, shadow } from "../theme";

const STATUSES = [
  { id: "pending", labelKey: "statusPending", bg: "#fef3c7", fg: "#b45309" },
  { id: "in-progress", labelKey: "statusInProgress", bg: "#dbeafe", fg: "#1d4ed8" },
  { id: "completed", labelKey: "statusCompleted", bg: "#dcfce7", fg: "#15803d" },
  { id: "cancelled", labelKey: "statusCancelled", bg: "#fee2e2", fg: "#b91c1c" },
];

function statusMeta(status) {
  return STATUSES.find((s) => s.id === status) || { bg: colors.border, fg: colors.textMuted };
}

export function AdminScreen({ onClose }) {
  const { t, language } = useApp();
  const [booting, setBooting] = useState(true);
  const [adminExists, setAdminExists] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authing, setAuthing] = useState(false);
  const [error, setError] = useState("");

  const [token, setToken] = useState(null);
  const [adminName, setAdminName] = useState("");
  const [section, setSection] = useState("orders");

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    let active = true;
    adminBootstrapStatus()
      .then((data) => active && setAdminExists(Boolean(data.adminExists)))
      .catch((e) => active && setError(e.message || t.adminCheckError))
      .finally(() => active && setBooting(false));
    return () => {
      active = false;
    };
  }, [t]);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    setDataError("");
    try {
      const [o, m] = await Promise.all([fetchOrders(), fetchMenu()]);
      setOrders(o);
      setMenuItems(m);
    } catch (e) {
      setDataError(e.message || t.dataLoadError);
    } finally {
      setLoadingData(false);
    }
  }, [t]);

  const handleAuth = async () => {
    if (!username.trim() || !password) {
      setError(t.fillCredentials);
      return;
    }
    setAuthing(true);
    setError("");
    try {
      if (adminExists === false) {
        if (password.length < 8) {
          setError(t.passwordRule);
          setAuthing(false);
          return;
        }
        await adminRegister(username.trim(), password);
        setAdminExists(true);
      }
      const res = await adminLogin(username.trim(), password);
      setToken(res.token);
      setAdminName(res.username);
      setPassword("");
      await loadData();
    } catch (e) {
      setError(e.message || t.loginFailed);
    } finally {
      setAuthing(false);
    }
  };

  const changeStatus = async (code, status) => {
    setBusy(code);
    try {
      const updated = await updateOrderStatus(code, status, token);
      setOrders((prev) => prev.map((o) => (o.id === code ? updated : o)));
    } catch (e) {
      Alert.alert(t.failed, e.message || t.statusUpdateFailed);
    } finally {
      setBusy(null);
    }
  };

  const toggleAvailable = async (item) => {
    setBusy(`menu-${item.id}`);
    try {
      const updated = await setMenuAvailability(item.id, !item.available, token);
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? updated : m)));
    } catch (e) {
      Alert.alert(t.failed, e.message || t.menuUpdateFailed);
    } finally {
      setBusy(null);
    }
  };

  const logout = () => {
    setToken(null);
    setAdminName("");
    setOrders([]);
    setMenuItems([]);
  };

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
        <Text style={styles.muted}>{t.adminChecking}</Text>
      </View>
    );
  }

  if (!token) {
    const isRegister = adminExists === false;
    return (
      <ScrollView contentContainerStyle={styles.authWrap} keyboardShouldPersistTaps="handled">
        <View style={styles.authCard}>
          <Text style={styles.authIcon}>🛡️</Text>
          <Text style={styles.authTitle}>{isRegister ? t.adminRegisterTitle : t.adminLoginTitle}</Text>
          <Text style={styles.authSub}>{isRegister ? t.adminRegisterSub : t.adminLoginSub}</Text>

          <Text style={styles.label}>{t.username}</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="admin"
            placeholderTextColor={colors.textMuted}
            value={username}
            onChangeText={setUsername}
          />

          <Text style={styles.label}>{t.password}</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            placeholder={isRegister ? t.passwordMin : "••••••••"}
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleAuth}
            returnKeyType="go"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.primaryBtn, authing && { opacity: 0.6 }]}
            onPress={handleAuth}
            disabled={authing}
          >
            <Text style={styles.primaryBtnText}>
              {authing ? t.processing : isRegister ? t.createEnter : t.signIn}
            </Text>
          </Pressable>

          <Pressable style={styles.linkBtn} onPress={onClose}>
            <Text style={styles.linkText}>{t.backToStore}</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topTitle}>{t.admin}</Text>
          <Text style={styles.muted}>{adminName}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable style={styles.ghostBtn} onPress={logout}>
            <Text style={styles.ghostText}>{t.signOut}</Text>
          </Pressable>
          <Pressable style={styles.ghostBtn} onPress={onClose}>
            <Text style={styles.ghostText}>{t.close}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.tabs}>
        {[
          { id: "orders", label: t.tabOrdersAdmin },
          { id: "menu", label: t.tabMenuAdmin },
        ].map((tabItem) => (
          <Pressable
            key={tabItem.id}
            style={[styles.tab, section === tabItem.id && styles.tabActive]}
            onPress={() => setSection(tabItem.id)}
          >
            <Text style={[styles.tabText, section === tabItem.id && styles.tabTextActive]}>
              {tabItem.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loadingData && <ActivityIndicator color={colors.accent} style={{ marginTop: 16 }} />}
      {dataError ? (
        <View style={styles.center}>
          <Text style={styles.error}>{dataError}</Text>
          <Pressable style={styles.ghostBtn} onPress={() => loadData()}>
            <Text style={styles.ghostText}>{t.retry}</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {section === "orders" && (
          <>
            {!loadingData && orders.length === 0 && <Text style={styles.muted}>{t.noOrders}</Text>}
            {orders.map((o) => {
              const s = statusMeta(o.status);
              return (
                <View key={o.id} style={styles.card}>
                  <View style={styles.cardHead}>
                    <Text style={styles.code}>{o.id}</Text>
                    <View style={[styles.badge, { backgroundColor: s.bg }]}>
                      <Text style={[styles.badgeText, { color: s.fg }]}>
                        {t[STATUSES.find((st) => st.id === o.status)?.labelKey] || o.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.meta}>
                    {o.customerName} · {o.orderType === "dine-in" ? t.orderTypeDineIn : t.orderTypeTakeaway}
                    {o.tableNumber ? ` · ${t.table} ${o.tableNumber}` : ""}
                  </Text>
                  <Text style={styles.items} numberOfLines={2}>
                    {o.items.map((i) => `${i.quantity}x ${dishName(i, language)}`).join(", ")}
                  </Text>
                  <Text style={styles.total}>{formatIDR(o.grandTotal)}</Text>
                  <View style={styles.statusRow}>
                    {STATUSES.map((st) => {
                      const active = o.status === st.id;
                      return (
                        <Pressable
                          key={st.id}
                          disabled={busy === o.id}
                          onPress={() => changeStatus(o.id, st.id)}
                          style={[styles.statusBtn, { backgroundColor: active ? st.fg : st.bg }]}
                        >
                          <Text style={[styles.statusBtnText, { color: active ? "#fff" : st.fg }]}>
                            {t[st.labelKey]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </>
        )}

        {section === "menu" && (
          <>
            {!loadingData && menuItems.length === 0 && <Text style={styles.muted}>{t.noMenu}</Text>}
            {menuItems.map((m) => (
              <View key={m.id} style={styles.menuRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuName}>{dishName(m, language)}</Text>
                  <Text style={styles.muted}>{formatIDR(m.price)}</Text>
                </View>
                <Pressable
                  disabled={busy === `menu-${m.id}`}
                  onPress={() => toggleAvailable(m)}
                  style={[
                    styles.availBtn,
                    { backgroundColor: m.available ? "#dcfce7" : "#fee2e2" },
                  ]}
                >
                  <Text style={[styles.availText, { color: m.available ? "#15803d" : "#b91c1c" }]}>
                    {m.available ? t.available : t.unavailable}
                  </Text>
                </Pressable>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: "center", justifyContent: "center", padding: 24, gap: 10 },
  muted: { color: colors.textMuted, fontSize: 13 },

  authWrap: { flexGrow: 1, justifyContent: "center", padding: 20 },
  authCard: { backgroundColor: colors.card, borderRadius: radii.lg, padding: 20, ...shadow.card },
  authIcon: { fontSize: 34, textAlign: "center" },
  authTitle: { fontSize: 20, fontWeight: "800", color: colors.text, textAlign: "center", marginTop: 6 },
  authSub: { fontSize: 13, color: colors.textMuted, textAlign: "center", marginTop: 6, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    backgroundColor: colors.bg,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 13, marginTop: 10 },
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  linkBtn: { alignItems: "center", marginTop: 14 },
  linkText: { color: colors.accent, fontWeight: "700", fontSize: 13 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  ghostBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.accentSoft,
  },
  ghostText: { color: colors.accent, fontWeight: "700", fontSize: 13 },

  tabs: { flexDirection: "row", gap: 8, padding: 12 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radii.md, backgroundColor: colors.card, alignItems: "center", borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  tabText: { color: colors.textMuted, fontWeight: "700", fontSize: 14 },
  tabTextActive: { color: colors.accent },

  card: { backgroundColor: colors.card, borderRadius: radii.md, padding: 14, marginBottom: 12, ...shadow.card },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 16, fontWeight: "800", color: colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 6 },
  items: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
  total: { color: colors.accent, fontWeight: "800", fontSize: 15, marginTop: 8 },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  statusBtn: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: radii.pill },
  statusBtnText: { fontSize: 12, fontWeight: "700" },

  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: 10,
    ...shadow.card,
  },
  menuName: { fontSize: 15, fontWeight: "700", color: colors.text },
  availBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill },
  availText: { fontSize: 12, fontWeight: "800" },
});
