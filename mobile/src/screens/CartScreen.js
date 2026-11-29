import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { formatIDR, useApp } from "../AppContext";

const ACCENT = "#f97316";

export function CartScreen({ onCheckout }) {
  const { cart, updateQuantity, removeFromCart, subtotal, tax, serviceFee, grandTotal } = useApp();

  if (cart.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Your cart is empty.</Text>
        <Text style={styles.muted}>Go to the Menu tab to add items.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {cart.map((item, index) => (
          <View key={`${item.id}-${index}`} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.nameEn || item.name}</Text>
              {item.notes ? <Text style={styles.notes}>Note: {item.notes}</Text> : null}
              <Text style={styles.price}>{formatIDR(item.price * item.quantity)}</Text>
            </View>
            <View style={styles.qtyRow}>
              <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(index, item.quantity - 1)}>
                <Text style={styles.qtyBtnText}>-</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{item.quantity}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(index, item.quantity + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </Pressable>
            </View>
            <Pressable style={styles.removeBtn} onPress={() => removeFromCart(index)}>
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>

      <View style={styles.summary}>
        <Row label="Subtotal" value={formatIDR(subtotal)} />
        <Row label="Tax (10%)" value={formatIDR(tax)} />
        <Row label="Service (5%)" value={formatIDR(serviceFee)} />
        <Row label="Total" value={formatIDR(grandTotal)} bold />
        <Pressable style={styles.checkoutBtn} onPress={onCheckout}>
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9fafb" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  empty: { fontSize: 18, fontWeight: "700", color: "#1f2937" },
  muted: { color: "#6b7280", marginTop: 8 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: "700", color: "#1f2937" },
  notes: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  price: { fontSize: 14, fontWeight: "700", color: ACCENT, marginTop: 4 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginHorizontal: 10 },
  qtyBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center" },
  qtyBtnText: { fontSize: 18, fontWeight: "700", color: "#374151" },
  qtyValue: { marginHorizontal: 10, fontSize: 15, fontWeight: "700" },
  removeBtn: { padding: 6 },
  removeText: { color: "#ef4444", fontSize: 12, fontWeight: "600" },
  summary: { backgroundColor: "#fff", borderRadius: 12, padding: 16, borderTopWidth: 1, borderTopColor: "#e5e7eb" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  rowLabel: { color: "#374151", fontSize: 14 },
  rowValue: { color: "#374151", fontSize: 14, fontWeight: "600" },
  bold: { fontWeight: "800", color: "#1f2937" },
  checkoutBtn: { backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  checkoutText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});