import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { Sparkles, Plus, Send } from "lucide-react";
import { formatIDR } from "../utils/formatPrice";
import { getLocalizedMenuField } from "../utils/menuLocalization";
import { API_BASE as API_URL } from "../utils/apiBase";

const WELCOME = {
  en: "Hi! 👋 I'm the KulinerKita assistant. Ask me anything — \"cheap eats\", \"refreshing drinks\", or \"under 50k\".",
  id: "Halo! 👋 Aku asisten KulinerKita. Tanya apa saja — misal \"makan murah\", \"minuman segar\", atau \"dibawah 50 ribu\".",
};

export const AiRecommendations = () => {
  const { language, addToCart, t } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "bot",
        text: WELCOME[language],
        suggestions: language === "id"
          ? ["Rekomendasi populer", "Makan murah", "Minuman segar", "Dessert manis"]
          : ["Popular picks", "Cheap eats", "Refreshing drinks", "Sweet desserts"],
      },
    ]);
  }, [language]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", text }]);
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI service failed.");
      setMessages((m) => [
        ...m,
        {
          id: `b-${Date.now()}`,
          role: "bot",
          text: data.reply,
          lang: data.lang || language,
          recommendations: data.recommendations || [],
          suggestions: data.suggestions || [],
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: `b-${Date.now()}`, role: "bot", text: "Sorry, I couldn't reach the assistant. Please try again. 🙏" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="summary-card ai-chat-card">
      <div className="flex justify-between items-center" style={{ marginBottom: "12px" }}>
        <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
          <Sparkles size={20} style={{ color: "var(--accent)" }} />
          {t.aiRecommendations}
        </h3>
      </div>

      <div className="ai-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`ai-message ${msg.role === "user" ? "ai-message-user" : "ai-message-bot"}`}>
            <div className={`ai-bubble ${msg.role === "user" ? "ai-bubble-user" : "ai-bubble-bot"}`}>
              <p className="ai-bubble-text">{msg.text}</p>

              {msg.recommendations?.map((item) => (
                <div key={item.id} className="ai-rec">
                  <img src={item.image} alt={getLocalizedMenuField(item, "name", msg.lang || language)} className="ai-rec-img" />
                  <div className="ai-rec-info">
                    <div className="ai-rec-name">{getLocalizedMenuField(item, "name", msg.lang || language)}</div>
                    <div className="ai-rec-reason">{(msg.lang || language) === "id" ? item.reasonId : item.reason}</div>
                    <div className="ai-rec-price">{formatIDR(item.price)}</div>
                  </div>
                  <button
                    className="btn"
                    style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                    onClick={() => addToCart({ ...item, available: true }, 1, "")}
                  >
                    <Plus size={14} /> {t.addToCart}
                  </button>
                </div>
              ))}

              {msg.suggestions?.length > 0 && (
                <div className="ai-suggestions">
                  {msg.suggestions.map((s) => (
                    <button key={s} className="ai-suggestion" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && <div className="ai-message ai-message-bot"><div className="ai-bubble ai-bubble-bot ai-typing">…</div></div>}
        <div ref={bottomRef} />
      </div>

      <div className="ai-chat-input">
        <input
          type="text"
          className="form-input"
          placeholder={language === "id" ? "Tanya soal menu, budget, atau rekomendasi..." : "Ask about dishes, budget, or recommendations..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }}
        />
        <button className="btn" onClick={() => send()} disabled={loading || !input.trim()}>
          <Send size={16} /> {language === "id" ? "Kirim" : "Send"}
        </button>
      </div>
    </div>
  );
};