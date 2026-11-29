import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Sparkles, Plus } from "lucide-react";
import { formatIDR } from "../utils/formatPrice";
import { getLocalizedMenuField } from "../utils/menuLocalization";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const AiRecommendations = () => {
  const { language, categories, addToCart, t } = useApp();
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
      const body = { count: 3 };
      if (category) body.category = category;
      if (budget && !Number.isNaN(Number(budget))) body.budget = Number(budget);

      const response = await fetch(`${API_URL}/api/ai/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The AI service failed.");
      }
      setResult(data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The AI service failed.");
    } finally {
      setLoading(false);
    }
  };

  const summary = result
    ? (language === "id" ? result.summaryId : result.summary)
    : "";

  return (
    <div className="summary-card" style={{ marginBottom: "24px", border: "1px solid var(--accent)" }}>
      <div className="flex justify-between items-center" style={{ marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
        <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
          <Sparkles size={20} style={{ color: "var(--accent)" }} />
          {t.aiRecommendations}
        </h3>
      </div>

      <div className="flex gap-2" style={{ flexWrap: "wrap", marginBottom: "12px" }}>
        <select
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ flex: 1, minWidth: "160px" }}
        >
          <option value="">{t.aiCategory}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {language === "id" ? cat.nameId : cat.nameEn}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          className="form-input"
          placeholder={t.aiBudget}
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          style={{ flex: 1, minWidth: "160px" }}
        />
        <button className="btn" onClick={ask} disabled={loading}>
          <Sparkles size={16} /> {loading ? t.aiThinking : t.askAi}
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: "var(--danger)", fontSize: "0.9rem", margin: "8px 0" }}>{error}</p>
      )}

      {result && (
        <div>
          <p className="text-secondary" style={{ marginBottom: "12px" }}>{summary}</p>
          <div className="menu-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {result.recommendations.map((item) => (
              <div key={item.id} className="menu-card" style={{ padding: "12px" }}>
                <img src={item.image} alt={getLocalizedMenuField(item, "name", language)} style={{ width: "100%", height: "100px", objectFit: "cover", borderRadius: "8px" }} />
                <h4 className="fw-bold" style={{ margin: "8px 0 4px" }}>{getLocalizedMenuField(item, "name", language)}</h4>
                <div className="text-accent fw-bold">{formatIDR(item.price)}</div>
                <p className="text-secondary" style={{ fontSize: "0.8rem", margin: "4px 0 8px" }}>
                  {language === "id" ? item.reasonId : item.reason}
                </p>
                <button
                  className="btn"
                  style={{ width: "100%", padding: "6px" }}
                  disabled={!item.available}
                  onClick={() => addToCart({ ...item, available: true }, 1, "")}
                >
                  <Plus size={14} /> {t.addToCart}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};