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
import { askAi } from "../api";
import { CATEGORIES, formatIDR, useApp } from "../AppContext";

const ACCENT = "#f97316";

export function AiScreen() {
  const { addToCart } = useApp();
  const [category, setCategory] = useState("");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const ask = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const payload = { count: 3 };
      if (category) payload.category = category;
      if (budget && !Number.isNaN(Number(budget))) payload.budget = Number(budget);
      setResult(await askAi(payload));
    } catch (e) {
      setError(e.message || "The AI service failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
      <Text style={styles.title}>AI Recommendations</Text>
      <Text style={styles.muted}>
        Tell the AI your category or budget and it will suggest dishes our customers order most.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Pressable
          style={[styles.chip, category === "" && styles.chipActive]}
          onPress={() => setCategory("")}
        >
          <Text style={[styles.chipText, category === "" && styles.chipTextActive]}>Any</Text>
        </Pressable>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.id}
            style={[styles.chip, category === c.id && styles.chipActive]}
            onPress={() => setCategory(c.id)}
          >
            <Text style={[styles.chipText, category === c.id && styles.chipTextActive]}>{c.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <TextInput
        style={styles.input}
        placeholder="Budget in Rp (optional)"
        keyboardType="number-pad"
        value={budget}
        onChangeText={setBudget}
      />

      <Pressable style={styles.askBtn} onPress={ask} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.askBtnText}>Ask AI</Text>
        )}
      </Pressable>

      {error && <Text style={styles.error}>{error}</Text>}

      {result && (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.summary}>{result.summary}</Text>
          {result.recommendations.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.itemName}>{item.nameEn || item.name}</Text>
              <Text style={styles.itemPrice}>{formatIDR(item.price)}</Text>
              <Text style={styles.reason}>{item.reason}</Text>
              <Pressable
                style={styles.addBtn}
                onPress={() => addToCart({ ...item, available: true }, 1, "")}
              >
                <Text style={styles.askBtnText}>Add to Cart</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  title: { fontSize: 22, fontWeight: "800", color: "#1f2937", marginBottom: 6 },
  muted: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  chips: { flexGrow: 0, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#f3f4f6", marginRight: 8 },
  chipActive: { backgroundColor: ACCENT },
  chipText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  chipTextActive: { color: "#fff" },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: "#fff", marginBottom: 12 },
  askBtn: { backgroundColor: ACCENT, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  askBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  error: { color: "#ef4444", marginTop: 12 },
  summary: { fontSize: 14, color: "#374151", marginBottom: 12 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10 },
  itemName: { fontSize: 16, fontWeight: "700", color: "#1f2937" },
  itemPrice: { fontSize: 14, fontWeight: "700", color: ACCENT, marginTop: 2 },
  reason: { fontSize: 13, color: "#6b7280", marginVertical: 8 },
  addBtn: { backgroundColor: ACCENT, borderRadius: 8, paddingVertical: 8, alignItems: "center" },
});