import React, { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { formatIDR, useApp } from "../AppContext";
import { dishDesc, dishName } from "../i18n";
import { colors, radii, shadow } from "../theme";

export function MenuCard({ item, compact = false }) {
  const { addToCart, t, language } = useApp();
  const [visible, setVisible] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const open = () => {
    if (!item.available) return;
    setVisible(true);
  };

  const add = () => {
    addToCart(item, quantity, notes);
    setVisible(false);
    setQuantity(1);
    setNotes("");
  };

  return (
    <>
      <Pressable
        style={[styles.card, compact && styles.cardCompact]}
        onPress={open}
        disabled={!item.available}
      >
        <Image
          source={{ uri: item.image }}
          style={compact ? styles.imageCompact : styles.image}
        />
        <View style={compact ? styles.infoCompact : styles.info}>
          <Text style={styles.name} numberOfLines={2}>{dishName(item, language)}</Text>
          <Text style={styles.price}>{formatIDR(item.price)}</Text>
          {item.available ? (
            <Pressable
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
              onPress={open}
            >
              <Text style={styles.addBtnText}>{t.addToCart}</Text>
            </Pressable>
          ) : (
            <View style={styles.soldOutPill}>
              <Text style={styles.soldOutText}>{t.soldOut}</Text>
            </View>
          )}
        </View>
      </Pressable>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={styles.modal} onPress={() => {}}>
            <Image source={{ uri: item.image }} style={styles.modalImage} />
            <Text style={styles.modalName}>{dishName(item, language)}</Text>
            <Text style={styles.modalPrice}>{formatIDR(item.price)}</Text>
            <Text style={styles.modalDesc}>{dishDesc(item, language)}</Text>

            <Text style={styles.label}>{t.specialNotes}</Text>
            <TextInput
              style={styles.input}
              placeholder={t.notesPlaceholder}
              placeholderTextColor={colors.textMuted}
              value={notes}
              onChangeText={setNotes}
            />

            <Text style={styles.label}>{t.quantity}</Text>
            <View style={styles.qtyRow}>
              <Pressable style={styles.qtyBtn} onPress={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Text style={styles.qtyBtnText}>−</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => setQuantity((q) => q + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </Pressable>
            </View>

            <Pressable style={styles.modalAdd} onPress={add}>
              <Text style={styles.addBtnText}>{t.addToCart} · {formatIDR(item.price * quantity)}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 10,
    marginBottom: 12,
    ...shadow.card,
  },
  cardCompact: {
    flexDirection: "column",
    width: "48%",
    padding: 8,
  },
  image: { width: 96, height: 96, borderRadius: radii.md },
  imageCompact: {
    width: "100%",
    height: 110,
    borderRadius: radii.md,
    marginBottom: 8,
  },
  info: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  infoCompact: { flex: 1, justifyContent: "space-between" },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  price: { fontSize: 14, fontWeight: "800", color: colors.accent, marginVertical: 4 },
  addBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  pressed: { backgroundColor: colors.accentDark },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  soldOutPill: {
    backgroundColor: "#fee2e2",
    borderRadius: radii.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: "flex-start",
  },
  soldOutText: { color: colors.danger, fontWeight: "700", fontSize: 12 },
  backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.55)", justifyContent: "flex-end" },
  modal: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    maxHeight: "92%",
  },
  modalImage: { width: "100%", height: 180, borderRadius: radii.md },
  modalName: { fontSize: 20, fontWeight: "800", color: colors.text, marginTop: 14 },
  modalPrice: { fontSize: 18, fontWeight: "800", color: colors.accent, marginTop: 4 },
  modalDesc: { fontSize: 14, color: colors.textMuted, marginTop: 8, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 12,
    fontSize: 14,
    backgroundColor: colors.bg,
    color: colors.text,
  },
  qtyRow: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: { fontSize: 22, fontWeight: "700", color: colors.accent, lineHeight: 24 },
  qtyValue: { marginHorizontal: 18, fontSize: 17, fontWeight: "800", color: colors.text },
  modalAdd: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 20,
  },
});