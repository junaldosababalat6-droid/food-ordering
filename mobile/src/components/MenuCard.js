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

const ACCENT = "#f97316";

export function MenuCard({ item, compact = false }) {
  const { addToCart } = useApp();
  const [visible, setVisible] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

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
        onPress={() => item.available && setVisible(true)}
        disabled={!item.available}
      >
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{item.nameEn || item.name}</Text>
          <Text style={styles.price}>{formatIDR(item.price)}</Text>
          {item.available ? (
            <Pressable style={styles.addBtn} onPress={() => setVisible(true)}>
              <Text style={styles.addBtnText}>Add to Cart</Text>
            </Pressable>
          ) : (
            <Text style={styles.soldOut}>Sold out</Text>
          )}
        </View>
      </Pressable>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={styles.modal} onPress={() => {}}>
            <Image source={{ uri: item.image }} style={styles.modalImage} />
            <Text style={styles.modalName}>{item.nameEn || item.name}</Text>
            <Text style={styles.modalPrice}>{formatIDR(item.price)}</Text>
            <Text style={styles.modalDesc}>{item.descriptionEn || item.description}</Text>

            <Text style={styles.label}>Special notes</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. no ice, extra spicy"
              value={notes}
              onChangeText={setNotes}
            />

            <Text style={styles.label}>Quantity</Text>
            <View style={styles.qtyRow}>
              <Pressable style={styles.qtyBtn} onPress={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Text style={styles.qtyBtnText}>-</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => setQuantity((q) => q + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </Pressable>
            </View>

            <Pressable style={[styles.addBtn, styles.modalAdd]} onPress={add}>
              <Text style={styles.addBtnText}>Add to Cart ({formatIDR(item.price * quantity)})</Text>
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
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardCompact: { flexDirection: "column", width: "48%" },
  image: { width: 90, height: 90, borderRadius: 10 },
  info: { flex: 1, marginLeft: 10, justifyContent: "space-between" },
  name: { fontSize: 15, fontWeight: "700", color: "#1f2937" },
  price: { fontSize: 14, fontWeight: "700", color: ACCENT, marginVertical: 4 },
  addBtn: {
    backgroundColor: ACCENT,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  soldOut: { color: "#ef4444", fontWeight: "700", fontSize: 13 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  modal: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  modalImage: { width: "100%", height: 180, borderRadius: 12 },
  modalName: { fontSize: 20, fontWeight: "800", color: "#1f2937", marginTop: 12 },
  modalPrice: { fontSize: 18, fontWeight: "700", color: ACCENT, marginTop: 4 },
  modalDesc: { fontSize: 14, color: "#6b7280", marginTop: 8 },
  label: { fontSize: 13, fontWeight: "700", color: "#374151", marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 8, padding: 10, marginTop: 6, fontSize: 14 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center" },
  qtyBtnText: { fontSize: 20, fontWeight: "700", color: "#374151" },
  qtyValue: { marginHorizontal: 16, fontSize: 16, fontWeight: "700" },
  modalAdd: { alignSelf: "stretch", alignItems: "center", marginTop: 16 },
});