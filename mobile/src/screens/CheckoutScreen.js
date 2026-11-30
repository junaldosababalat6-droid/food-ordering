import React, { useState } from "react";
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
import { formatIDR, useApp } from "../AppContext";
import { colors, radii, shadow } from "../theme";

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
      Alert.alert("Data belum lengkap", "Silakan isi nama Anda terlebih dahulu.", [{ text: "OK" }]);
      return;
    }
    if (orderType === "dine-in" && !table.trim()) {
      Alert.alert("Data belum lengkap", "Silakan isi nomor meja Anda.", [{ text: "OK" }]);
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
      <View style={styles.successWrap}>
        <View style={styles.successCircle}>
          <Text style={styles.successCheck}>✓</Text>
        </View>
        <Text style={styles.successTitle}>Order Confirmed!</Text>
        <Text style={styles.successCode}>{placed.id}</Text>
        <Text style={styles.muted}>Your order is being prepared.</Text>
        <View style={styles.successTotalCard}>
          <Text style={styles.successTotalLabel}>Total Paid</Text>
          <Text style={styles.successTotal}>{formatIDR(placed.grandTotal)}</Text>
        </View>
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
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
        placeholderTextColor={colors.textMuted}
      />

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
          <TextInput
            style={styles.input}
            value={table}
            onChangeText={setTable}
            keyboardType="number-pad"
            placeholderTextColor={colors.textMuted}
          />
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
        <View style={styles.divider} />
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
  container: { flex: 1, backgroundColor: colors.bg },
  back: { color: colors.accent, fontWeight: "700", fontSize: 15 },
  title: { fontSize: 22, fontWeight: "800", color: colors.text, marginBottom: 6 },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginTop: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 13,
    fontSize: 15,
    backgroundColor: colors.card,
    color: colors.text,
  },
  typeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  typeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeBtnActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  typeText: { fontSize: 14, fontWeight: "600", color: colors.text },
  typeTextActive: { color: "#fff" },
  payBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payText: { fontSize: 14, fontWeight: "600", color: colors.text },
  summary: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 16,
    marginTop: 20,
    marginBottom: 12,
    ...shadow.card,
  },
  summaryTitle: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  rowLabel: { color: colors.textMuted, fontSize: 14 },
  rowValue: { color: colors.text, fontSize: 14, fontWeight: "600" },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
  bold: { fontWeight: "800", color: colors.text, fontSize: 16 },
  error: { color: colors.danger, marginBottom: 12 },
  primaryBtn: { backgroundColor: colors.accent, borderRadius: radii.md, paddingVertical: 15, alignItems: "center", marginTop: 4 },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  successWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.bg, paddingBottom: 80 },
  successCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.success, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  successCheck: { color: "#fff", fontSize: 44, fontWeight: "800", lineHeight: 52 },
  successTitle: { fontSize: 24, fontWeight: "800", color: colors.text },
  successCode: { fontSize: 20, fontWeight: "800", color: colors.accent, marginTop: 10 },
  successTotalCard: { backgroundColor: colors.card, borderRadius: radii.md, paddingHorizontal: 32, paddingVertical: 14, marginTop: 16, alignItems: "center", ...shadow.card },
  successTotalLabel: { fontSize: 12, color: colors.textMuted, fontWeight: "600" },
  successTotal: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 2 },
  muted: { color: colors.textMuted, marginTop: 10, textAlign: "center", lineHeight: 20 },
});