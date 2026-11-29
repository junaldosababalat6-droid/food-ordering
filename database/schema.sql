.PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS menu_items (
    menu_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_id TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    description_en TEXT NOT NULL DEFAULT '',
    description_id TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    is_available INTEGER NOT NULL DEFAULT 1
        CHECK (is_available IN (0, 1))
);

CREATE TABLE IF NOT EXISTS orders (
    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    table_number TEXT,
    order_type TEXT NOT NULL
        CHECK (order_type IN ('dine-in', 'takeaway')),
    subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
    tax INTEGER NOT NULL DEFAULT 0 CHECK (tax >= 0),
    service_fee INTEGER NOT NULL DEFAULT 0 CHECK (service_fee >= 0),
    grand_total INTEGER NOT NULL CHECK (grand_total >= 0),
    payment_method TEXT NOT NULL
        CHECK (payment_method IN ('qris', 'cash', 'transfer')),
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK (grand_total = subtotal + tax + service_fee)
);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    menu_item_id INTEGER NOT NULL,
    item_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    notes TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items (menu_item_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
    ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id
    ON order_items (menu_item_id);

INSERT INTO menu_items (
    menu_item_id, name, name_en, name_id, description, description_en,
    description_id, price, category, image_url, is_available
) VALUES
    (1, 'Nasi Goreng Special', 'Special Fried Rice', 'Nasi Goreng Spesial',
     'Nasi goreng dengan ayam, telur, sate, dan kerupuk.',
     'Fried rice with chicken, egg, satay, and crackers.',
     'Nasi goreng dengan ayam, telur, sate, dan kerupuk.',
     45000, 'main-dishes', '', 1),
    (2, 'Iced Lemon Tea', 'Iced Lemon Tea', 'Es Teh Lemon',
     'Teh segar dengan lemon dan es.',
     'Freshly brewed tea with lemon and ice.',
     'Teh segar dengan lemon dan es.',
     20000, 'drinks', '', 1),
    (3, 'Crispy French Fries', 'Crispy French Fries', 'Kentang Goreng Renyah',
     'Kentang goreng renyah.',
     'Crispy golden fries.',
     'Kentang goreng renyah.',
     25000, 'snacks', '', 1);

INSERT INTO orders (
    order_id, order_code, customer_name, table_number, order_type,
    subtotal, tax, service_fee, grand_total, payment_method, status
) VALUES
    (1001, 'ORD-1001', 'John Doe', '3', 'dine-in',
     130000, 13000, 6500, 149500, 'qris', 'completed'),
    (1002, 'ORD-1002', 'Sarah Smith', NULL, 'takeaway',
     70000, 7000, 3500, 80500, 'cash', 'in-progress');

INSERT INTO order_items (
    order_id, menu_item_id, item_name, unit_price, quantity, notes
) VALUES
    (1001, 1, 'Nasi Goreng Special', 45000, 2, 'Extra spicy'),
    (1001, 2, 'Iced Lemon Tea', 20000, 2, 'Less ice'),
    (1002, 2, 'Iced Lemon Tea', 20000, 1, 'No sugar'),
    (1002, 3, 'Crispy French Fries', 25000, 2, 'Extra salt');

SELECT
    o.order_code,
    o.customer_name,
    o.order_type,
    mi.name AS menu_item,
    oi.item_name AS ordered_name,
    oi.unit_price,
    oi.quantity,
    oi.unit_price * oi.quantity AS line_total,
    oi.notes
FROM orders AS o
JOIN order_items AS oi ON oi.order_id = o.order_id
JOIN menu_items AS mi ON mi.menu_item_id = oi.menu_item_id
ORDER BY o.order_id, oi.order_item_id;

.tables
.schema menu_items
.headers on
.mode column
SELECT * FROM menu_items;
SELECT * FROM orders;
SELECT * FROM order_items;
