import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

// The single SQLite database file for the whole app (menu, orders, auth, notes).
// In production on Render this lives on a persistent disk (see DB_PATH) so data
// survives restarts. Locally it defaults to a file next to this module.
const DB_PATH = process.env.DB_PATH || fileURLToPath(new URL("./food-ordering.db", import.meta.url));
const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_id TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS menu_items (
    menu_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_en TEXT NOT NULL DEFAULT '',
    name_id TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    description_en TEXT NOT NULL DEFAULT '',
    description_id TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL REFERENCES categories(id),
    image_url TEXT NOT NULL DEFAULT '',
    is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1))
  );

  CREATE TABLE IF NOT EXISTS orders (
    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    table_number TEXT,
    order_type TEXT NOT NULL CHECK (order_type IN ('dine-in', 'takeaway')),
    subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
    tax INTEGER NOT NULL DEFAULT 0 CHECK (tax >= 0),
    service_fee INTEGER NOT NULL DEFAULT 0 CHECK (service_fee >= 0),
    grand_total INTEGER NOT NULL CHECK (grand_total >= 0),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('qris', 'cash', 'transfer')),
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    menu_item_id INTEGER NOT NULL REFERENCES menu_items(menu_item_id),
    item_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    notes TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT ''
  );

  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
  CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id ON order_items (menu_item_id);
  CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes (user_id);
`);

const CATEGORIES = [
  { id: "main-dishes", nameEn: "Main Dishes", nameId: "Makanan Utama" },
  { id: "drinks", nameEn: "Drinks", nameId: "Minuman" },
  { id: "snacks", nameEn: "Snacks", nameId: "Cemilan" },
  { id: "desserts", nameEn: "Desserts", nameId: "Makanan Penutup" },
];

const MENU_ITEMS = [
  ["Nasi Goreng Special", "Special Fried Rice", "Nasi Goreng Spesial",
    "Indonesian style fried rice with chicken, egg, satay, and crackers.",
    "Indonesian-style fried rice served with chicken, egg, satay, and crackers.",
    "Nasi goreng khas Indonesia yang disajikan dengan ayam, telur, sate, dan kerupuk.",
    45000, "main-dishes", "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80", 1],
  ["Chicken Burger Deluxe", "Deluxe Chicken Burger", "Burger Ayam Spesial",
    "Juicy crispy chicken patty with cheese, lettuce, and special sauce.",
    "Crispy, juicy chicken with cheese, lettuce, and our special sauce.",
    "Ayam renyah dan juicy dengan keju, selada, serta saus spesial.",
    55000, "main-dishes", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", 1],
  ["Pepperoni Pizza", "Pepperoni Pizza", "Pizza Pepperoni",
    "Classic Italian pizza loaded with mozzarella cheese and pepperoni slices.",
    "Classic Italian pizza topped with mozzarella cheese and pepperoni.",
    "Pizza klasik Italia dengan taburan keju mozzarella dan irisan pepperoni.",
    85000, "main-dishes", "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80", 1],
  ["Iced Lemon Tea", "Iced Lemon Tea", "Es Teh Lemon",
    "Refreshing freshly brewed tea with real lemon juice and ice.",
    "Refreshing freshly brewed tea with real lemon juice, served over ice.",
    "Teh segar yang diseduh langsung dengan perasan lemon asli dan es.",
    20000, "drinks", "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80", 1],
  ["Avocado Smoothie", "Avocado Smoothie", "Jus Alpukat",
    "Creamy fresh avocado smoothie drizzled with chocolate syrup.",
    "Creamy fresh avocado blended into a smoothie and finished with chocolate syrup.",
    "Alpukat segar yang lembut diblender menjadi smoothie dengan siraman cokelat.",
    35000, "drinks", "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80", 1],
  ["Crispy French Fries", "Crispy French Fries", "Kentang Goreng Renyah",
    "Golden crispy potato fries served with chili sauce and mayonnaise.",
    "Golden, crispy fries served with chili sauce and mayonnaise.",
    "Kentang goreng renyah keemasan yang disajikan dengan saus sambal dan mayones.",
    25000, "snacks", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", 1],
  ["Crispy Chicken Wings", "Crispy Chicken Wings", "Sayap Ayam Renyah",
    "Spicy glazed chicken wings tossed in barbecue hot sauce.",
    "Crispy chicken wings coated in a spicy barbecue glaze.",
    "Sayap ayam renyah berbalut saus barbeku pedas.",
    40000, "snacks", "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80", 1],
  ["Chocolate Lava Cake", "Chocolate Lava Cake", "Kue Lava Cokelat",
    "Warm chocolate cake with a gooey molten chocolate center and vanilla ice cream.",
    "Warm chocolate cake with a molten center, served with vanilla ice cream.",
    "Kue cokelat hangat dengan bagian tengah yang lumer, disajikan bersama es krim vanila.",
    38000, "desserts", "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80", 1],
  ["Matcha Green Tea Ice Cream", "Matcha Green Tea Ice Cream", "Es Krim Teh Hijau Matcha",
    "Rich and creamy Japanese matcha ice cream with red bean paste.",
    "Rich, creamy Japanese matcha ice cream with sweet red bean paste.",
    "Es krim matcha Jepang yang lembut dan kaya rasa dengan pasta kacang merah manis.",
    30000, "desserts", "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80", 0],
];

function seed() {
  const hasCategories = db.prepare("SELECT COUNT(*) AS count FROM categories").get().count > 0;
  if (!hasCategories) {
    const insertCategory = db.prepare("INSERT INTO categories (id, name_en, name_id) VALUES (?, ?, ?)");
    db.exec("BEGIN");
    try {
      for (const category of CATEGORIES) {
        insertCategory.run(category.id, category.nameEn, category.nameId);
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  const hasMenu = db.prepare("SELECT COUNT(*) AS count FROM menu_items").get().count > 0;
  if (!hasMenu) {
    const insertMenu = db.prepare(`
      INSERT INTO menu_items
        (name, name_en, name_id, description, description_en, description_id,
         price, category, image_url, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    db.exec("BEGIN");
    try {
      for (const item of MENU_ITEMS) {
        insertMenu.run(...item);
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  const hasOrders = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count > 0;
  if (!hasOrders) {
    const insertOrder = db.prepare(`
      INSERT INTO orders
        (order_code, customer_name, table_number, order_type, subtotal, tax,
         service_fee, grand_total, payment_method, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items
        (order_id, menu_item_id, item_name, unit_price, quantity, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    db.exec("BEGIN");
    try {
      const order1 = insertOrder.run(
        "ORD-1001", "John Doe", "3", "dine-in", 90000, 9000, 4500, 103500,
        "qris", "completed", new Date(Date.now() - 3600000 * 2).toISOString()
      );
      insertOrderItem.run(Number(order1.lastInsertRowid), 1, "Nasi Goreng Special", 45000, 2, "Extra spicy");

      const order2 = insertOrder.run(
        "ORD-1002", "Sarah Smith", null, "takeaway", 70000, 7000, 3500, 80500,
        "cash", "in-progress", new Date(Date.now() - 1800000).toISOString()
      );
      insertOrderItem.run(Number(order2.lastInsertRowid), 4, "Iced Lemon Tea", 20000, 1, "No sugar");
      insertOrderItem.run(Number(order2.lastInsertRowid), 6, "Crispy French Fries", 25000, 2, "Extra salt");

      const order3 = insertOrder.run(
        "ORD-1003", "Michael Brown", "12", "dine-in", 155000, 15500, 7750, 178250,
        "transfer", "pending", new Date().toISOString()
      );
      insertOrderItem.run(Number(order3.lastInsertRowid), 3, "Pepperoni Pizza", 85000, 1, "Well done");
      insertOrderItem.run(Number(order3.lastInsertRowid), 5, "Avocado Smoothie", 35000, 2, "");

      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

seed();

export default db;