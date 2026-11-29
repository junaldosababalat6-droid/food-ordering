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

const ACCENT = "#f97316";

const statusColor = {
  pending: "#f59e0b",
  "in-progress": "#3b82f6",
  completed: "#16a34a",
  cancelled: "#ef4444",
};

export function OrdersScreen() {
  const { orders, ordersLoading, reloadOrders } = useApp();
  const [search, setSearch] = useState("");

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by order number or name..."
        value={search}
        onChangeText={setSearch}
      />

      <Pressable style={styles.refresh} onPress={reloadOrders}>
        <Text style={styles.refreshText}>{ordersLoading ? "Refreshing..." : "Refresh"}</Text>
      </Pressable>

      {ordersLoading && <ActivityIndicator color={ACCENT} style={{ marginTop: 10 }} />}

      <FlatList
        data={filtered}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={<Text style={styles.empty}>No orders found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.code}>{item.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColor[item.status] || "#6b7280" }]}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.meta}>
              {item.customerName} · {item.orderType} {item.tableNumber ? `· Table ${item.tableNumber}` : ""}
            </Text>
            <Text style={styles.items}>
              {item.items.map((i) => `${i.quantity}x ${i.nameEn || i.name}`).join(", ")}
            </Text>
            <Text style={styles.total}>{formatIDR(item.grandTotal)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9fafb" },
  search: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: "#fff" },
  refresh: { alignSelf: "flex-start", marginTop: 10, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#eef2ff" },
  refreshText: { color: "#4f46e5", fontWeight: "700" },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginTop: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 16, fontWeight: "800", color: "#1f2937" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  meta: { color: "#6b7280", fontSize: 13, marginTop: 6 },
  items: { color: "#374151", fontSize: 13, marginTop: 6 },
  total: { color: ACCENT, fontWeight: "800", fontSize: 15, marginTop: 8 },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },
});