import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useApp } from "../AppContext";

export function PromoBanner() {
  const { t } = useApp();
  return (
    <View style={styles.banner}>
      <View style={styles.circleTop} />
      <View style={styles.circleBottom} />
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{t.promoBadge}</Text>
        </View>
        <Text style={styles.title}>{t.promoTitle}</Text>
        <Text style={styles.subtitle}>{t.promoSubtitle}</Text>
      </View>
      <Text style={styles.emoji}>🍔</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#ea580c",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 132,
  },
  circleTop: {
    position: "absolute",
    top: -40,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  circleBottom: {
    position: "absolute",
    bottom: -50,
    left: 60,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  content: { flex: 1, paddingRight: 8 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgeText: { color: "#fff", fontWeight: "800", fontSize: 11, letterSpacing: 1 },
  title: { color: "#fff", fontSize: 24, fontWeight: "800", lineHeight: 28 },
  subtitle: { color: "rgba(255,255,255,0.9)", fontSize: 13, marginTop: 4 },
  emoji: { fontSize: 54, alignSelf: "center" },
});