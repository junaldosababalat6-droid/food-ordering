import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CATEGORIES, useApp } from "../AppContext";
import { MenuCard } from "../components/MenuCard";

const ACCENT = "#f97316";

export function MenuScreen() {
  const { menu, menuLoading, menuError, reloadMenu } = useApp();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = menu.filter((item) => {
    const name = (item.nameEn || item.name).toLowerCase();
    const matchesSearch = name.includes(search.toLowerCase());
    const matchesCategory = category === "all" || item.category === category;
    return matchesSearch && matchesCategory;
  });

  if (menuLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={ACCENT} />
        <Text style={styles.muted}>Loading menu...</Text>
      </View>
    );
  }

  if (menuError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{menuError}</Text>
        <Pressable style={styles.primaryBtn} onPress={reloadMenu}>
          <Text style={styles.primaryBtnText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search food & drinks..."
        value={search}
        onChangeText={setSearch}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Pressable
          style={[styles.chip, category === "all" && styles.chipActive]}
          onPress={() => setCategory("all")}
        >
          <Text style={[styles.chipText, category === "all" && styles.chipTextActive]}>All</Text>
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

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MenuCard item={item} compact />}
        numColumns={2}
        columnWrapperStyle={styles.colWrap}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={<Text style={styles.empty}>No menu items found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  muted: { color: "#6b7280", marginTop: 8 },
  error: { color: "#ef4444", marginBottom: 12, textAlign: "center" },
  search: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, fontSize: 15, backgroundColor: "#fff", marginBottom: 12 },
  chips: { flexGrow: 0, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#f3f4f6", marginRight: 8 },
  chipActive: { backgroundColor: ACCENT },
  chipText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  chipTextActive: { color: "#fff" },
  colWrap: { justifyContent: "space-between" },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 40 },
  primaryBtn: { backgroundColor: ACCENT, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 20 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});