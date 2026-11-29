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
  let menu = db.prepare("SELECT * FROM menu_items WHERE is_available = 1").all();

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
    const fallback = db.prepare("SELECT * FROM menu_items WHERE is_available = 1").all()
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

export default router;