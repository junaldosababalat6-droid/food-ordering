import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { askAiChat } from "../api";
import { formatIDR, useApp } from "../AppContext";
import { colors, radii, shadow } from "../theme";

let nextId = 0;
const uid = () => `m${nextId++}`;

const QUICK_REPLIES = ["Rekomendasi populer", "Makan murah", "Minuman segar", "Dessert manis"];

export function AiScreen() {
  const { addToCart } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: uid(),
      role: "bot",
      text: "Halo! 👋 Aku asisten KulinerKita. Tanya apa saja — misal \"makan murah\", \"minuman segar\", atau \"dibawah 50 ribu\".",
      suggestions: QUICK_REPLIES,
    },
  ]);
  const scrollRef = useRef(null);

  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { id: uid(), role: "user", text }]);
    setLoading(true);
    try {
      const data = await askAiChat(text);
      setMessages((m) => [
        ...m,
        {
          id: uid(),
          role: "bot",
          text: data.reply,
          lang: data.lang || "id",
          recommendations: data.recommendations || [],
          suggestions: data.suggestions || [],
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: uid(), role: "bot", text: "Ups, aku gagal menghubungi asisten. Coba lagi ya. 🙏" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View key={msg.id} style={msg.role === "user" ? styles.userWrap : styles.botWrap}>
            {msg.role === "bot" ? <Text style={styles.botAvatar}>✨</Text> : null}
            <View style={msg.role === "user" ? styles.userBubble : styles.botBubble}>
              <Text style={msg.role === "user" ? styles.userText : styles.botText}>{msg.text}</Text>

              {msg.recommendations?.map((item) => (
                <View key={String(item.id)} style={styles.recCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recName}>{(msg.lang || "id") === "id" ? (item.nameId || item.nameEn) : (item.nameEn || item.name)}</Text>
                    <Text style={styles.recReason}>{(msg.lang || "id") === "id" ? (item.reasonId || item.reason) : (item.reason || item.reasonId)}</Text>
                    <Text style={styles.recPrice}>{formatIDR(item.price)}</Text>
                  </View>
                  <Pressable
                    style={styles.recAdd}
                    onPress={() => addToCart({ ...item, available: true }, 1, "")}
                  >
                    <Text style={styles.recAddText}>+ Add</Text>
                  </Pressable>
                </View>
              ))}

              {msg.suggestions?.length > 0 && (
                <View style={styles.chips}>
                  {msg.suggestions.map((s) => (
                    <Pressable key={s} style={styles.chip} onPress={() => send(s)}>
                      <Text style={styles.chipText}>{s}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}

        {loading && <ActivityIndicator color={colors.accent} style={{ marginVertical: 12 }} />}
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Tanya rekomendasi menu..."
          placeholderTextColor={colors.textMuted}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send()}
          returnKeyType="send"
        />
        <Pressable
          style={[styles.sendBtn, (!input.trim() || loading) && { opacity: 0.5 }]}
          onPress={() => send()}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendText}>Kirim</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, paddingBottom: 12 },
  userWrap: { flexDirection: "row", justifyContent: "flex-end", marginBottom: 12 },
  botWrap: { flexDirection: "row", justifyContent: "flex-start", marginBottom: 12, maxWidth: "92%" },
  botAvatar: { fontSize: 24, marginRight: 8, alignSelf: "flex-end" },
  userBubble: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    maxWidth: "85%",
  },
  botBubble: {
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    ...shadow.card,
    flexShrink: 1,
  },
  userText: { color: "#fff", fontSize: 14, lineHeight: 20 },
  botText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  recCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recName: { fontSize: 14, fontWeight: "700", color: colors.text },
  recReason: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  recPrice: { fontSize: 13, fontWeight: "800", color: colors.accent, marginTop: 4 },
  recAdd: {
    backgroundColor: colors.accent,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 8,
  },
  recAddText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
  },
  chipText: { color: colors.accent, fontWeight: "700", fontSize: 12 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    backgroundColor: colors.bg,
    color: colors.text,
  },
  sendBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  sendText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});