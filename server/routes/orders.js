import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../middleware.js";
import { orderToJson } from "../mappers.js";

const router = Router();

const ORDER_TYPES = new Set(["dine-in", "takeaway"]);
const PAYMENT_METHODS = new Set(["qris", "cash", "transfer"]);
const STATUSES = new Set(["pending", "in-progress", "completed", "cancelled"]);

// 10% tax + 5% service fee, matching the existing web checkout logic.
const TAX_RATE = 0.1;
const SERVICE_RATE = 0.05;

function generateOrderCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = `ORD-${Math.floor(1000 + Math.random() * 900000)}`;
    const existing = db.prepare("SELECT order_id FROM orders WHERE order_code = ?").get(code);
    if (!existing) return code;
  }
  throw new Error("Could not generate a unique order code.");
}

function getOrderByCode(code) {
  return db.prepare("SELECT * FROM orders WHERE order_code = ?").get(code);
}

function validateOrderBody(body) {
  const { customerName, tableNumber, orderType, paymentMethod, items } = body || {};

  if (typeof customerName !== "string" || !customerName.trim()) {
    return { error: "`customerName` is required." };
  }
  if (tableNumber !== undefined && tableNumber !== null && typeof tableNumber !== "string") {
    return { error: "`tableNumber` must be a string or null." };
  }
  if (!ORDER_TYPES.has(orderType)) {
    return { error: "`orderType` must be 'dine-in' or 'takeaway'." };
  }
  if (!PAYMENT_METHODS.has(paymentMethod)) {
    return { error: "`paymentMethod` must be 'qris', 'cash' or 'transfer'." };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "`items` must be a non-empty array." };
  }

  const resolved = [];
  for (const item of items) {
    const menuItemId = Number(item?.menuItemId);
    const quantity = Number(item?.quantity);
    const notes = item?.notes ?? "";

    if (!Number.isSafeInteger(menuItemId) || menuItemId <= 0) {
      return { error: "Each item must have a valid `menuItemId`." };
    }
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      return { error: "Each item must have a `quantity` greater than 0." };
    }
    if (typeof notes !== "string") {
      return { error: "Each item `notes` must be a string." };
    }

    const menu = db.prepare("SELECT menu_item_id, name, price FROM menu_items WHERE menu_item_id = ?").get(menuItemId);
    if (!menu) {
      return { error: `Menu item ${menuItemId} does not exist.` };
    }

    resolved.push({ menuItemId, quantity, notes: notes.trim(), name: menu.name, price: menu.price });
  }

  return { value: { customerName, tableNumber, orderType, paymentMethod, items: resolved } };
}

// Public: list all orders (newest first). The customer "My orders" view filters
// by name on the client; admin mutations below are token-protected.
router.get("/orders", (req, res) => {
  const orders = db.prepare("SELECT * FROM orders ORDER BY order_id DESC").all();
  return res.json(orders.map((row) => orderToJson(row)));
});

// Public: look up one order by its order code (used by the track-order screen).
router.get("/orders/:code", (req, res) => {
  const order = getOrderByCode(req.params.code);
  if (!order) return res.status(404).json({ error: "Order not found." });
  return res.json(orderToJson(order));
});

// Public: create an order. Prices are looked up on the server so a client
// cannot tamper with them.
router.post("/orders", (req, res, next) => {
  const { value, error } = validateOrderBody(req.body);
  if (error) return res.status(400).json({ error });

  const { customerName, tableNumber, orderType, paymentMethod, items } = value;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const serviceFee = Math.round(subtotal * SERVICE_RATE);
  const grandTotal = subtotal + tax + serviceFee;
  const orderCode = generateOrderCode();

  const insertOrder = db.prepare(`
    INSERT INTO orders
      (order_code, customer_name, table_number, order_type, subtotal, tax, service_fee, grand_total, payment_method, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN IMMEDIATE");
  let orderId;
  try {
    orderId = Number(insertOrder.run(
      orderCode, customerName.trim(), tableNumber || null, orderType,
      subtotal, tax, serviceFee, grandTotal, paymentMethod
    ).lastInsertRowid);

    for (const item of items) {
      insertItem.run(orderId, item.menuItemId, item.name, item.price, item.quantity, item.notes);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    return next(error);
  }

  const row = db.prepare("SELECT * FROM orders WHERE order_id = ?").get(orderId);
  return res.status(201).json(orderToJson(row));
});

// Admin: update an order's status.
router.patch("/orders/:code/status", requireAdmin, (req, res) => {
  const order = getOrderByCode(req.params.code);
  if (!order) return res.status(404).json({ error: "Order not found." });

  const { status } = req.body || {};
  if (!STATUSES.has(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }

  db.prepare("UPDATE orders SET status = ? WHERE order_id = ?").run(status, order.order_id);
  const updated = db.prepare("SELECT * FROM orders WHERE order_id = ?").get(order.order_id);
  return res.json(orderToJson(updated));
});

// Admin: delete an order (its items are removed by ON DELETE CASCADE).
router.delete("/orders/:code", requireAdmin, (req, res) => {
  const order = getOrderByCode(req.params.code);
  if (!order) return res.status(404).json({ error: "Order not found." });

  db.prepare("DELETE FROM orders WHERE order_id = ?").run(order.order_id);
  return res.json({ message: "Order deleted." });
});

export default router;