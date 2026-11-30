import { Router } from "express";
import db from "../db.js";
import { menuToJson } from "../mappers.js";

const router = Router();

// A rule-based recommendation engine. It ranks each available dish by how often
// it has actually been ordered (from order_items) and then applies the user's
// optional filters (category and budget). This runs fully on our own server, so
// it costs nothing and cannot fail during the demo.
function popularityMap() {
  const rows = db
    .prepare("SELECT menu_item_id, SUM(quantity) AS total FROM order_items GROUP BY menu_item_id")
    .all();
  const map = new Map();
  for (const row of rows) {
    map.set(Number(row.menu_item_id), Number(row.total));
  }
  return map;
}

function availableItems() {
  return db.prepare("SELECT * FROM menu_items WHERE is_available = 1").all();
}

router.post("/ai/recommend", (req, res) => {
  const { category, budget, count } = req.body || {};

  if (category !== undefined && typeof category !== "string") {
    return res.status(400).json({ error: "`category` must be a string." });
  }
  if (budget !== undefined && (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0)) {
    return res.status(400).json({ error: "`budget` must be a non-negative number." });
  }

  const requestedCount = typeof count === "number" && count > 0 ? Math.min(Math.floor(count), 6) : 3;

  const popularity = popularityMap();
  let menu = availableItems();

  if (category) {
    menu = menu.filter((item) => item.category === category);
  }
  if (budget !== undefined) {
    menu = menu.filter((item) => item.price <= budget);
  }

  // Rank by popularity first, then price ascending as a tiebreaker.
  menu.sort((a, b) => {
    const popDiff = (popularity.get(Number(b.menu_item_id)) || 0) - (popularity.get(Number(a.menu_item_id)) || 0);
    if (popDiff !== 0) return popDiff;
    return a.price - b.price;
  });

  const top = menu.slice(0, requestedCount).map((row) => {
    const orderCount = popularity.get(Number(row.menu_item_id)) || 0;
    const item = menuToJson(row);
    let reason;
    let reasonId;
    if (orderCount > 0) {
      reason = `Ordered ${orderCount} time${orderCount === 1 ? "" : "s"} by our customers`;
      reasonId = `Dipesan ${orderCount} kali oleh pelanggan kami`;
    } else if (budget !== undefined) {
      reason = `Fits your budget of Rp ${budget.toLocaleString("id-ID")}`;
      reasonId = `Sesuai anggaran Anda sebesar Rp ${budget.toLocaleString("id-ID")}`;
    } else {
      reason = "Chef's recommendation";
      reasonId = "Rekomendasi chef";
    }
    return { ...item, reason, reasonId, orderCount };
  });

  let summary;
  let summaryId;
  if (top.length === 0) {
    summary = "No dishes match those filters. Here is what our customers love most instead.";
    summaryId = "Tidak ada menu yang cocok dengan filter tersebut. Berikut menu kesukaan pelanggan kami.";
    const fallback = availableItems()
      .sort((a, b) => (popularity.get(Number(b.menu_item_id)) || 0) - (popularity.get(Number(a.menu_item_id)) || 0))
      .slice(0, 3)
      .map((row) => ({ ...menuToJson(row), orderCount: popularity.get(Number(row.menu_item_id)) || 0 }));
    return res.json({
      model: "rule-based-recommender",
      summary,
      summaryId,
      recommendations: fallback,
    });
  }

  summary = `Based on what our customers order most${category ? ` in ${category.replace("-", " ")}` : ""}${budget !== undefined ? ` within a Rp ${budget.toLocaleString("id-ID")} budget` : ""}, here are ${top.length} suggestion${top.length === 1 ? "" : "s"}:`;
  summaryId = `Berdasarkan menu yang paling sering dipesan pelanggan kami${category ? ` di kategori ${category.replace("-", " ")}` : ""}${budget !== undefined ? ` dengan anggaran Rp ${budget.toLocaleString("id-ID")}` : ""}, berikut ${top.length} saran:`;

  return res.json({ model: "rule-based-recommender", summary, summaryId, recommendations: top });
});

// ---------------------------------------------------------------------------
// Conversational assistant — a small, dependency-free "AI" that understands
// everyday requests (greetings, budget, category, spicy/sweet, popular, etc.)
// in both English and Indonesian, and answers with concrete, orderable dishes.
// ---------------------------------------------------------------------------

// Keywords matched against the whole message; the longest match wins so that a
// specific phrase like "es krim" beats a generic one. Generic words like "food"
// or "makan" are intentionally NOT mapped to a category — they just mean "eat".
const CATEGORY_KEYWORDS = [
  { kw: "makanan utama", category: "main-dishes" },
  { kw: "makanan penutup", category: "desserts" },
  { kw: "main dish", category: "main-dishes" },
  { kw: "main course", category: "main-dishes" },
  { kw: "fried rice", category: "main-dishes" },
  { kw: "nasi goreng", category: "main-dishes" },
  { kw: "ice cream", category: "desserts" },
  { kw: "es krim", category: "desserts" },
  { kw: "minuman", category: "drinks" },
  { kw: "dessert", category: "desserts" },
  { kw: "penutup", category: "desserts" },
  { kw: "cemilan", category: "snacks" },
  { kw: "camilan", category: "snacks" },
  { kw: "gorengan", category: "snacks" },
  { kw: "smoothie", category: "drinks" },
  { kw: "drink", category: "drinks" },
  { kw: "minum", category: "drinks" },
  { kw: "haus", category: "drinks" },
  { kw: "thirsty", category: "drinks" },
  { kw: "snack", category: "snacks" },
  { kw: "kentang", category: "snacks" },
  { kw: "fries", category: "snacks" },
  { kw: "wings", category: "snacks" },
  { kw: "sayap", category: "snacks" },
  { kw: "burger", category: "main-dishes" },
  { kw: "pizza", category: "main-dishes" },
  { kw: "nasi", category: "main-dishes" },
  { kw: "cake", category: "desserts" },
  { kw: "kue", category: "desserts" },
  { kw: "matcha", category: "desserts" },
  { kw: "tea", category: "drinks" },
  { kw: "teh", category: "drinks" },
  { kw: "jus", category: "drinks" },
  { kw: "juice", category: "drinks" },
];

const ID_HINTS = ["murah", "pedas", "manis", "rekomendasi", "saran", "sarankan", "makan", "minum",
  "makanan", "minuman", "yang", "dong", "aja", "saya", "aku", "tolong", "penutup", "cemil",
  "camil", "enak", "haus", "lapar", "populer", "terlaris", "diskon", "menu", "halo", "hai",
  "berapa", "harga", "kamu", "anda", "bisa", "boleh", "pengen", "ingin", "mau", "dibawah",
  "di bawah", "ribu", "paling", "bagi"];

const EN_HINTS = ["cheap", "spicy", "sweet", "recommend", "suggest", "eat", "drink", "food",
  "please", "what", "should", "under", "budget", "popular", "best", "dessert", "snack", "hello",
  "hi", "menu", "price", "you", "i", "want", "need", "delicious", "good"];

function detectLanguage(lower) {
  let idCount = 0;
  let enCount = 0;
  for (const w of ID_HINTS) if (lower.includes(w)) idCount++;
  for (const w of EN_HINTS) if (lower.includes(w)) enCount++;
  if (idCount === 0 && enCount === 0) return "en";
  return idCount >= enCount ? "id" : "en";
}

function detectCategory(lower) {
  const matches = CATEGORY_KEYWORDS.filter((entry) => lower.includes(entry.kw));
  if (matches.length === 0) return null;
  matches.sort((a, b) => b.kw.length - a.kw.length);
  return matches[0].category;
}

function detectBudget(lower) {
  const ribu = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu|k)\b/);
  if (ribu) return Math.round(parseFloat(ribu[1].replace(",", ".")) * 1000);
  const rp = lower.match(/\brp\.?\s?(\d[\d.,]*)/i);
  if (rp) return parseInt(rp[1].replace(/[.,]/g, ""), 10);
  const num = lower.match(/[<=]?\s*(\d{4,}(?:[.,]\d{1,3})?)/);
  if (num) return parseInt(num[1].replace(/[.,]/g, ""), 10);
  return null;
}

function isGreeting(lower) {
  return /^(halo|hai|hallo|hello|hi|hey|hei|yo|selamat)\b/.test(lower.trim());
}

function buildResults(rows, popularity, lang, budget) {
  return rows.map((row) => {
    const orderCount = popularity.get(Number(row.menu_item_id)) || 0;
    const item = menuToJson(row);
    let reason = "Chef's recommendation";
    let reasonId = "Rekomendasi chef";
    if (orderCount > 0) {
      reason = `Ordered ${orderCount}× by our customers`;
      reasonId = `Dipesan ${orderCount}× oleh pelanggan kami`;
    } else if (budget) {
      reason = `Fits your budget of Rp ${budget.toLocaleString("id-ID")}`;
      reasonId = `Sesuai anggaran Rp ${budget.toLocaleString("id-ID")}`;
    }
    return { ...item, reason, reasonId, orderCount };
  });
}

const CATEGORY_LABELS = {
  id: { "main-dishes": "makanan utama", drinks: "minuman", snacks: "cemilan", desserts: "penutup" },
  en: { "main-dishes": "main dishes", drinks: "drinks", snacks: "snacks", desserts: "desserts" },
};

const QUICK_REPLIES = {
  en: ["Popular picks", "Cheap eats", "Refreshing drinks", "Sweet desserts"],
  id: ["Rekomendasi populer", "Makan murah", "Minuman segar", "Dessert manis"],
};

router.post("/ai/chat", (req, res) => {
  const { message } = req.body || {};
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "`message` is required." });
  }

  const lower = message.trim().toLowerCase();
  const lang = detectLanguage(lower);
  const popularity = popularityMap();
  const suggestions = QUICK_REPLIES[lang];

  const greeting = isGreeting(lower);
  const category = detectCategory(lower);
  const budget = detectBudget(lower);
  const spicy = /pedas|spicy/.test(lower);
  const sweet = /manis|sweet/.test(lower);
  const cheap = /murah|cheap|ekonomis|terjangkau/.test(lower);
  const popular = /populer|terlaris|best|popular|favorit|favorite/.test(lower);

  let menu = availableItems();
  if (category) menu = menu.filter((item) => item.category === category);
  if (spicy) menu = menu.filter((item) => /pedas|spicy/i.test(`${item.name_en} ${item.name_id} ${item.description_en} ${item.description_id}`));
  if (sweet) menu = menu.filter((item) => item.category === "desserts");
  if (budget) menu = menu.filter((item) => item.price <= budget);

  if (cheap) {
    menu.sort((a, b) => a.price - b.price);
  } else {
    menu.sort((a, b) => {
      const popDiff = (popularity.get(Number(b.menu_item_id)) || 0) - (popularity.get(Number(a.menu_item_id)) || 0);
      if (popDiff !== 0) return popDiff;
      return a.price - b.price;
    });
  }

  let reply;
  let fallback = false;
  if (menu.length === 0) {
    fallback = true;
    menu = availableItems().sort(
      (a, b) => (popularity.get(Number(b.menu_item_id)) || 0) - (popularity.get(Number(a.menu_item_id)) || 0)
    );
  }

  const recommendations = buildResults(menu.slice(0, 3), popularity, lang, budget || null);

  if (greeting) {
    reply = lang === "id"
      ? "Halo! 👋 Aku asisten KulinerKita. Tanya saja, misalnya: \"rekomendasi populer\", \"makan murah\", \"minuman segar\", atau \"dibawah 50 ribu\"."
      : "Hi! 👋 I'm the KulinerKita assistant. Just ask — for example: \"popular picks\", \"cheap eats\", \"refreshing drinks\", or \"under 50k\".";
    return res.json({ model: "kulinerkita-assistant", lang, reply, recommendations, suggestions });
  }

  if (fallback) {
    reply = lang === "id"
      ? "Hmm, aku tidak menemukan yang cocok dengan permintaanmu. Ini menu paling populer sebagai gantinya 👇"
      : "Hmm, I couldn't find a perfect match. Here's what customers love most instead 👇";
  } else if (lang === "id") {
    let qualifier = "";
    if (cheap) qualifier = "paling hemat";
    else if (popular) qualifier = "paling populer";
    else if (spicy) qualifier = "pedas";
    else if (sweet) qualifier = "manis";
    else if (budget) qualifier = `di bawah Rp ${budget.toLocaleString("id-ID")}`;
    else if (category) qualifier = CATEGORY_LABELS.id[category] || category;
    reply = qualifier ? `Ini pilihan ${qualifier} untukmu 🍽️` : "Ini saran terbaik untukmu 🍽️";
  } else {
    let qualifier = "";
    if (cheap) qualifier = "cheapest";
    else if (popular) qualifier = "most popular";
    else if (spicy) qualifier = "spicy";
    else if (sweet) qualifier = "sweet";
    else if (budget) qualifier = `under Rp ${budget.toLocaleString("id-ID")}`;
    else if (category) qualifier = CATEGORY_LABELS.en[category] || category;
    reply = qualifier ? `Here are the ${qualifier} options for you 🍽️` : "Here are my best picks for you 🍽️";
  }

  return res.json({ model: "kulinerkita-assistant", lang, reply, recommendations, suggestions });
});

export default router;