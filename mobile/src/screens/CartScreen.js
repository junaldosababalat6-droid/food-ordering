import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { formatIDR, useApp } from "../AppContext";
import { dishName } from "../i18n";
import { colors, radii, shadow } from "../theme";

export function CartScreen({ onCheckout }) {
  const { cart, updateQuantity, removeFromCart, subtotal, tax, serviceFee, grandTotal, t, language } = useApp();

  if (cart.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.empty}>{t.cartEmpty}</Text>
        <Text style={styles.muted}>{t.cartEmptyHint}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t.cartTitle}</Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
        {cart.map((item, index) => (
          <View key={`${item.id}-${index}`} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{dishName(item, language)}</Text>
              {item.notes ? <Text style={styles.notes}>{t.cartNote}: {item.notes}</Text> : null}
              <Text style={styles.price}>{formatIDR(item.price * item.quantity)}</Text>
            </View>
            <View style={styles.controls}>
              <View style={styles.qtyRow}>
                <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(index, item.quantity - 1)}>
                  <Text style={styles.qtyBtnText}>−</Text>
                </Pressable>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <Pressable style={styles.qtyBtn} onPress={() => updateQuantity(index, item.quantity + 1)}>
                  <Text style={styles.qtyBtnText}>+</Text>
                </Pressable>
              </View>
              <Pressable style={styles.removeBtn} onPress={() => removeFromCart(index)}>
                <Text style={styles.removeText}>{t.remove}</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.summary}>
        <Row label={t.subtotal} value={formatIDR(subtotal)} />
        <Row label={t.tax} value={formatIDR(tax)} />
        <Row label={t.service} value={formatIDR(serviceFee)} />
        <View style={styles.divider} />
        <Row label={t.total} value={formatIDR(grandTotal)} bold />
        <Pressable style={styles.checkoutBtn} onPress={onCheckout}>
          <Text style={styles.checkoutText}>{t.proceedCheckout}</Text>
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
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  title: { fontSize: 22, fontWeight: "800", color: colors.text, marginBottom: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  emptyIcon: { fontSize: 44, marginBottom: 10 },
  empty: { fontSize: 18, fontWeight: "700", color: colors.text },
  muted: { color: colors.textMuted, marginTop: 6, textAlign: "center" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 10,
    ...shadow.card,
  },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  notes: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  price: { fontSize: 14, fontWeight: "800", color: colors.accent, marginTop: 4 },
  controls: { alignItems: "flex-end", marginLeft: 10 },
  qtyRow: { flexDirection: "row", alignItems: "center" },
  qtyBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  qtyBtnText: { fontSize: 18, fontWeight: "700", color: colors.accent, lineHeight: 21 },
  qtyValue: { marginHorizontal: 10, fontSize: 15, fontWeight: "700", color: colors.text },
  removeBtn: { paddingVertical: 4, paddingHorizontal: 4, marginTop: 4 },
  removeText: { color: colors.danger, fontSize: 12, fontWeight: "600" },
  summary: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.card,
  },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  rowLabel: { color: colors.textMuted, fontSize: 14 },
  rowValue: { color: colors.text, fontSize: 14, fontWeight: "600" },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
  bold: { fontWeight: "800", color: colors.text, fontSize: 16 },
  checkoutBtn: { backgroundColor: colors.accent, borderRadius: radii.md, paddingVertical: 15, alignItems: "center", marginTop: 6 },
  checkoutText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});