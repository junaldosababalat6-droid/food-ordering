import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../middleware.js";
import { menuToJson, categoryToJson } from "../mappers.js";

const router = Router();

function parseMenuId(value) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function validateMenuItem(body) {
  const {
    name, nameEn, nameId,
    description = "", descriptionEn = "", descriptionId = "",
    price, category, image = "",
  } = body || {};

  const baseName = (name || "").trim() || (nameEn || "").trim() || (nameId || "").trim();
  const baseDescription = (description || "").trim() || (descriptionEn || "").trim() || (descriptionId || "").trim();

  if (!baseName) return { error: "`name` is required." };
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return { error: "`price` must be a non-negative number." };
  }
  if (typeof category !== "string" || !category.trim()) {
    return { error: "`category` is required." };
  }

  const normalizedCategory = category.trim();
  const categoryExists = db.prepare("SELECT id FROM categories WHERE id = ?").get(normalizedCategory);
  if (!categoryExists) {
    return { error: "`category` does not exist." };
  }

  for (const [key, value] of Object.entries({ name, nameEn, nameId, description, descriptionEn, descriptionId, image })) {
    if (value !== undefined && value !== null && typeof value !== "string") {
      return { error: `\`${key}\` must be a string.` };
    }
  }

  return {
    value: {
      name: baseName,
      nameEn: (nameEn || "").trim() || baseName,
      nameId: (nameId || "").trim() || baseName,
      description: baseDescription,
      descriptionEn: (descriptionEn || "").trim(),
      descriptionId: (descriptionId || "").trim(),
      price: Math.round(price),
      category: normalizedCategory,
      image: (image || "").trim(),
    },
  };
}

// Public: list categories.
router.get("/categories", (req, res) => {
  const rows = db.prepare("SELECT id, name_en, name_id FROM categories ORDER BY id").all();
  return res.json(rows.map(categoryToJson));
});

// Public: list all menu items (optionally filter to available only).
router.get("/menu", (req, res) => {
  const rows = req.query.available === "1"
    ? db.prepare("SELECT * FROM menu_items WHERE is_available = 1 ORDER BY menu_item_id").all()
    : db.prepare("SELECT * FROM menu_items ORDER BY menu_item_id").all();
  return res.json(rows.map(menuToJson));
});

// Public: single menu item.
router.get("/menu/:id", (req, res) => {
  const id = parseMenuId(req.params.id);
  const row = id && db.prepare("SELECT * FROM menu_items WHERE menu_item_id = ?").get(id);
  if (!row) return res.status(404).json({ error: "Menu item not found." });
  return res.json(menuToJson(row));
});

// Admin: create a menu item.
router.post("/menu", requireAdmin, (req, res) => {
  const { value, error } = validateMenuItem(req.body);
  if (error) return res.status(400).json({ error });

  const result = db.prepare(`
    INSERT INTO menu_items
      (name, name_en, name_id, description, description_en, description_id, price, category, image_url, is_available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(value.name, value.nameEn, value.nameId, value.description, value.descriptionEn, value.descriptionId, value.price, value.category, value.image);

  const row = db.prepare("SELECT * FROM menu_items WHERE menu_item_id = ?").get(Number(result.lastInsertRowid));
  return res.status(201).json(menuToJson(row));
});

// Admin: update a menu item.
router.put("/menu/:id", requireAdmin, (req, res) => {
  const id = parseMenuId(req.params.id);
  const existing = id && db.prepare("SELECT menu_item_id FROM menu_items WHERE menu_item_id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Menu item not found." });

  const { value, error } = validateMenuItem(req.body);
  if (error) return res.status(400).json({ error });

  db.prepare(`
    UPDATE menu_items
       SET name = ?, name_en = ?, name_id = ?, description = ?, description_en = ?,
           description_id = ?, price = ?, category = ?, image_url = ?
     WHERE menu_item_id = ?
  `).run(value.name, value.nameEn, value.nameId, value.description, value.descriptionEn, value.descriptionId, value.price, value.category, value.image, id);

  const row = db.prepare("SELECT * FROM menu_items WHERE menu_item_id = ?").get(id);
  return res.json(menuToJson(row));
});

// Admin: toggle availability (also accepts partial fields).
router.patch("/menu/:id", requireAdmin, (req, res) => {
  const id = parseMenuId(req.params.id);
  const existing = id && db.prepare("SELECT * FROM menu_items WHERE menu_item_id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Menu item not found." });

  const { available } = req.body || {};
  if (typeof available === "boolean") {
    db.prepare("UPDATE menu_items SET is_available = ? WHERE menu_item_id = ?")
      .run(available ? 1 : 0, id);
  }

  const row = db.prepare("SELECT * FROM menu_items WHERE menu_item_id = ?").get(id);
  return res.json(menuToJson(row));
});

// Admin: delete a menu item.
router.delete("/menu/:id", requireAdmin, (req, res) => {
  const id = parseMenuId(req.params.id);
  const existing = id && db.prepare("SELECT menu_item_id FROM menu_items WHERE menu_item_id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Menu item not found." });

  const used = db.prepare("SELECT COUNT(*) AS count FROM order_items WHERE menu_item_id = ?").get(id).count;
  if (used > 0) {
    return res.status(409).json({ error: "Cannot delete a menu item that is referenced by an order." });
  }

  db.prepare("DELETE FROM menu_items WHERE menu_item_id = ?").run(id);
  return res.json({ message: "Menu item deleted." });
});

export default router;