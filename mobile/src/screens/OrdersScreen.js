import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { formatIDR, useApp } from "../AppContext";
import { dishName } from "../i18n";
import { colors, radii, shadow } from "../theme";

const statusStyle = {
  pending: { bg: "#fef3c7", fg: "#b45309" },
  "in-progress": { bg: "#dbeafe", fg: "#1d4ed8" },
  completed: { bg: "#dcfce7", fg: "#15803d" },
  cancelled: { bg: "#fee2e2", fg: "#b91c1c" },
};

const STATUS_LABELS = {
  pending: "statusPending",
  "in-progress": "statusInProgress",
  completed: "statusCompleted",
  cancelled: "statusCancelled",
};

export function OrdersScreen() {
  const { orders, ordersLoading, reloadOrders, t, language } = useApp();
  const [search, setSearch] = useState("");

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t.ordersTitle}</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder={t.ordersSearch}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <Pressable style={styles.refresh} onPress={reloadOrders}>
          <Text style={styles.refreshText}>{ordersLoading ? "…" : t.refresh}</Text>
        </Pressable>
      </View>

      {ordersLoading && <ActivityIndicator color={colors.accent} style={{ marginTop: 10 }} />}

      <FlatList
        data={filtered}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyText}>{t.ordersEmpty}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const s = statusStyle[item.status] || { bg: colors.border, fg: colors.textMuted };
          return (
            <View style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.code}>{item.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                  <Text style={[styles.statusText, { color: s.fg }]}>
                    {t[STATUS_LABELS[item.status]] || item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.meta}>
                {item.customerName} · {item.orderType === "dine-in" ? t.orderTypeDineIn : t.orderTypeTakeaway}
                {item.tableNumber ? ` · ${t.table} ${item.tableNumber}` : ""}
              </Text>
              <Text style={styles.items} numberOfLines={2}>
                {item.items.map((i) => `${i.quantity}x ${dishName(i, language)}`).join(", ")}
              </Text>
              <Text style={styles.total}>{formatIDR(item.grandTotal)}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 16, backgroundColor: colors.bg },
  title: { fontSize: 22, fontWeight: "800", color: colors.text, marginBottom: 12 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  search: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 13,
    fontSize: 15,
    backgroundColor: colors.card,
    color: colors.text,
  },
  refresh: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.accentSoft,
  },
  refreshText: { color: colors.accent, fontWeight: "700", fontSize: 13 },
  card: { backgroundColor: colors.card, borderRadius: radii.md, padding: 14, marginTop: 12, ...shadow.card },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 16, fontWeight: "800", color: colors.text },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 6 },
  items: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
  total: { color: colors.accent, fontWeight: "800", fontSize: 15, marginTop: 8 },
  empty: { alignItems: "center", marginTop: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { textAlign: "center", color: colors.textMuted, fontSize: 15 },
});