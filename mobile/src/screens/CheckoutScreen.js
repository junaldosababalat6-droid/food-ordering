import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { formatIDR, useApp } from "../AppContext";

const ACCENT = "#f97316";
const PAYMENTS = [
  { id: "qris", label: "QRIS" },
  { id: "cash", label: "Cash" },
  { id: "transfer", label: "Bank Transfer" },
];

export function CheckoutScreen({ onBack, onDone }) {
  const { cart, subtotal, tax, serviceFee, grandTotal, submitOrder } = useApp();
  const [name, setName] = useState("");
  const [table, setTable] = useState("1");
  const [orderType, setOrderType] = useState("dine-in");
  const [payment, setPayment] = useState("qris");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(null);

  const submit = async () => {
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const order = await submitOrder({
        customerName: name.trim(),
        tableNumber: table,
        orderType,
        paymentMethod: payment,
      });
      setPlaced(order);
    } catch (e) {
      setError(e.message || "Could not place the order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <View style={styles.center}>
        <Text style={styles.successTitle}>Order Confirmed!</Text>
        <Text style={styles.successCode}>{placed.id}</Text>
        <Text style={styles.muted}>Your order is being prepared.</Text>
        <Text style={styles.successTotal}>{formatIDR(placed.grandTotal)}</Text>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => {
            setPlaced(null);
            setName("");
            onDone();
          }}
        >
          <Text style={styles.primaryBtnText}>View Orders</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Pressable onPress={onBack} style={{ marginBottom: 12 }}>
        <Text style={styles.back}>← Back to Cart</Text>
      </Pressable>

      <Text style={styles.title}>Checkout</Text>

      <Text style={styles.label}>Customer name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter your name" />

      <Text style={styles.label}>Service type</Text>
      <View style={styles.typeRow}>
        {["dine-in", "takeaway"].map((type) => (
          <Pressable
            key={type}
            style={[styles.typeBtn, orderType === type && styles.typeBtnActive]}
            onPress={() => setOrderType(type)}
          >
            <Text style={[styles.typeText, orderType === type && styles.typeTextActive]}>
              {type === "dine-in" ? "Dine In" : "Takeaway"}
            </Text>
          </Pressable>
        ))}
      </View>

      {orderType === "dine-in" && (
        <>
          <Text style={styles.label}>Table number</Text>
          <TextInput style={styles.input} value={table} onChangeText={setTable} keyboardType="number-pad" />
        </>
      )}

      <Text style={styles.label}>Payment method</Text>
      <View style={styles.typeRow}>
        {PAYMENTS.map((p) => (
          <Pressable
            key={p.id}
            style={[styles.payBtn, payment === p.id && styles.typeBtnActive]}
            onPress={() => setPayment(p.id)}
          >
            <Text style={[styles.payText, payment === p.id && styles.typeTextActive]}>{p.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Items ({cart.length})</Text>
        <Row label="Subtotal" value={formatIDR(subtotal)} />
        <Row label="Tax (10%)" value={formatIDR(tax)} />
        <Row label="Service (5%)" value={formatIDR(serviceFee)} />
        <Row label="Total" value={formatIDR(grandTotal)} bold />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.primaryBtn} onPress={submit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Place Order</Text>}
      </Pressable>
    </ScrollView>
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
  container: { flex: 1, backgroundColor: "#f9fafb" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  back: { color: ACCENT, fontWeight: "600" },
  title: { fontSize: 22, fontWeight: "800", color: "#1f2937", marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#374151", marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: "#fff" },
  typeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  typeBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb" },
  typeBtnActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  typeText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  typeTextActive: { color: "#fff" },
  payBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb" },
  payText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  summary: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginTop: 20, marginBottom: 12 },
  summaryTitle: { fontSize: 15, fontWeight: "700", color: "#1f2937", marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  rowLabel: { color: "#374151", fontSize: 14 },
  rowValue: { color: "#374151", fontSize: 14, fontWeight: "600" },
  bold: { fontWeight: "800", color: "#1f2937" },
  error: { color: "#ef4444", marginBottom: 12 },
  primaryBtn: { backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 14, alignItems: "center", marginTop: 4 },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  successTitle: { fontSize: 24, fontWeight: "800", color: "#16a34a" },
  successCode: { fontSize: 22, fontWeight: "800", color: ACCENT, marginTop: 12 },
  successTotal: { fontSize: 16, fontWeight: "700", color: "#1f2937", marginTop: 8 },
  muted: { color: "#6b7280", marginTop: 8, textAlign: "center" },
  successBtn: { marginTop: 20 },
});