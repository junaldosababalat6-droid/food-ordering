import db from "./db.js";

// Converts a menu_items row from SQLite into the JSON the web and mobile apps expect.
export function menuToJson(row) {
  if (!row) return null;
  return {
    id: Number(row.menu_item_id),
    name: row.name,
    nameEn: row.name_en,
    nameId: row.name_id,
    description: row.description,
    descriptionEn: row.description_en,
    descriptionId: row.description_id,
    price: row.price,
    category: row.category,
    image: row.image_url,
    available: Boolean(row.is_available),
  };
}

export function categoryToJson(row) {
  return { id: row.id, nameEn: row.name_en, nameId: row.name_id };
}

// Loads all items belonging to an order, joined with the menu so every item
// also carries its localized names for display in any language.
export function getOrderItems(orderId) {
  return db
    .prepare(
      `SELECT oi.menu_item_id, oi.item_name, oi.unit_price, oi.quantity, oi.notes,
              mi.name_en, mi.name_id
         FROM order_items AS oi
         LEFT JOIN menu_items AS mi ON mi.menu_item_id = oi.menu_item_id
        WHERE oi.order_id = ?
        ORDER BY oi.order_item_id`
    )
    .all(orderId)
    .map((item) => ({
      id: String(item.menu_item_id),
      menuItemId: Number(item.menu_item_id),
      name: item.item_name,
      nameEn: item.name_en || item.item_name,
      nameId: item.name_id || item.item_name,
      price: item.unit_price,
      quantity: item.quantity,
      notes: item.notes,
    }));
}

export function orderToJson(row, includeItems = true) {
  if (!row) return null;
  const order = {
    id: row.order_code,
    customerName: row.customer_name,
    tableNumber: row.table_number,
    orderType: row.order_type,
    subtotal: row.subtotal,
    tax: row.tax,
    serviceFee: row.service_fee,
    grandTotal: row.grand_total,
    paymentMethod: row.payment_method,
    status: row.status,
    timestamp: row.created_at,
  };
  if (includeItems) {
    order.items = getOrderItems(Number(row.order_id));
  }
  return order;
}