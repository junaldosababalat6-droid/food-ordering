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
import { PromoBanner } from "../components/PromoBanner";
import { colors, radii } from "../theme";

export function MenuScreen() {
  const { menu, menuLoading, menuError, reloadMenu, t } = useApp();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = menu.filter((item) => {
    const q = search.trim().toLowerCase();
    const nameEn = (item.nameEn || item.name || "").toLowerCase();
    const nameId = (item.nameId || item.name || "").toLowerCase();
    const matchesSearch = !q || nameEn.includes(q) || nameId.includes(q);
    const matchesCategory = category === "all" || item.category === category;
    return matchesSearch && matchesCategory;
  });

  if (menuLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.muted}>{t.menuLoading}</Text>
      </View>
    );
  }

  if (menuError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>{t.menuErrorTitle}</Text>
        <Text style={styles.muted}>{t.menuErrorBody}</Text>
        <Pressable style={styles.primaryBtn} onPress={reloadMenu}>
          <Text style={styles.primaryBtnText}>{t.retry}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <PromoBanner />

        <TextInput
          style={styles.search}
          placeholder={t.menuSearch}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chips}
          contentContainerStyle={styles.chipsContent}
        >
          <Chip label={t.menuAll} active={category === "all"} onPress={() => setCategory("all")} />
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={t[c.labelKey]} active={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MenuCard item={item} compact />}
        numColumns={2}
        columnWrapperStyle={styles.colWrap}
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🍽</Text>
            <Text style={styles.emptyText}>{t.menuEmpty}</Text>
          </View>
        }
      />
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  muted: { color: colors.textMuted, marginTop: 10, textAlign: "center", lineHeight: 20 },
  errorTitle: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 6 },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 13,
    fontSize: 15,
    backgroundColor: colors.card,
    color: colors.text,
    marginBottom: 10,
  },
  chips: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 14,
  },
  chipsContent: {
    paddingRight: 8,
    paddingVertical: 2,
  },
  chip: {
    height: 36,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.text },
  chipTextActive: { color: "#fff" },
  colWrap: { justifyContent: "space-between" },
  listContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24 },
  empty: { alignItems: "center", marginTop: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { textAlign: "center", color: colors.textMuted, fontSize: 15 },
  primaryBtn: { backgroundColor: colors.accent, borderRadius: radii.md, paddingVertical: 12, paddingHorizontal: 28, marginTop: 12 },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});