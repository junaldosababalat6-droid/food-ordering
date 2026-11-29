import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { initialCategories } from "../data/initialData";
import { translations } from "../translations/translations";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const ADMIN_TOKEN_KEY = "bite_dash_admin_token";

const AppContext = createContext();

function apiFetch(path, options = {}) {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const headers = { ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API_URL}${path}`, { ...options, headers });
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const AppProvider = ({ children }) => {
  // Language State
  const [language, setLanguageState] = useState(() => localStorage.getItem("bite_dash_lang") || "en");
  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem("bite_dash_lang", lang);
  };

  // Theme State
  const [theme, setThemeState] = useState(() => localStorage.getItem("bite_dash_theme") || "light");
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setThemeState(newTheme);
    localStorage.setItem("bite_dash_theme", newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Table Number State
  const [tableNumber, setTableNumberState] = useState(() => localStorage.getItem("bite_dash_table") || "1");
  const setTableNumber = (num) => {
    setTableNumberState(num);
    localStorage.setItem("bite_dash_table", num);
  };

  // Order Type State (dine-in / takeaway)
  const [orderType, setOrderType] = useState(() => localStorage.getItem("bite_dash_order_type") || "dine-in");

  // Cart State (kept locally; only menu items and orders live on the server)
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bite_dash_cart") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("bite_dash_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item, quantity = 1, notes = "") => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (cartItem) => cartItem.id === item.id && cartItem.notes === notes
      );
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex] = { ...updated[existingIndex], quantity: updated[existingIndex].quantity + quantity };
        return updated;
      }
      return [...prevCart, { ...item, quantity, notes }];
    });
  };

  const removeFromCart = (index) => {
    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
  };

  const updateCartQuantity = (index, quantity) => {
    if (quantity <= 0) {
      removeFromCart(index);
      return;
    }
    setCart((prevCart) => {
      const updated = [...prevCart];
      updated[index] = { ...updated[index], quantity };
      return updated;
    });
  };

  const updateCartNotes = (index, notes) => {
    setCart((prevCart) => {
      const updated = [...prevCart];
      updated[index] = { ...updated[index], notes };
      return updated;
    });
  };

  const clearCart = () => setCart([]);

  // Menu items loaded from the API (single shared backend for web + mobile)
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const fetchMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      const data = await readJson(await apiFetch("/api/menu"));
      setMenuItems(data);
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : "Could not load the menu.");
    } finally {
      setMenuLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await readJson(await apiFetch("/api/orders"));
      setOrders(data);
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
    fetchOrders();
  }, [fetchMenu, fetchOrders]);

  // Admin authentication (backend-backed via /api/admin/*)
  const [adminUser, setAdminUser] = useState(null);
  const [adminAuthLoading, setAdminAuthLoading] = useState(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));
  const [adminAuthError, setAdminAuthError] = useState("");

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);

    if (!token) {
      return () => { active = false; };
    }

    apiFetch("/api/admin/me")
      .then(readJson)
      .then((admin) => {
        if (active) {
          setAdminUser({ username: admin.username });
          setAdminAuthError("");
        }
      })
      .catch((error) => {
        if (active) {
          if (error.status === 401 || error.status === 403) {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
          }
          setAdminUser(null);
          setAdminAuthError(error instanceof Error ? error.message : "Could not verify admin session.");
        }
      })
      .finally(() => {
        if (active) setAdminAuthLoading(false);
      });

    return () => { active = false; };
  }, []);

  // Current Customer Name State
  const [customerName, setCustomerNameState] = useState(() => localStorage.getItem("bite_dash_customer_name") || "");
  const setCustomerName = (name) => {
    setCustomerNameState(name);
    localStorage.setItem("bite_dash_customer_name", name);
  };

  const loginAdmin = async (username, password) => {
    try {
      const data = await readJson(await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      }));
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminUser({ username: data.username });
      setAdminAuthError("");
      return { success: true };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : "Cannot reach the admin API." };
    }
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem("bite_dash_admin");
  };

  // Orders (backend-backed)
  const deleteOrder = async (orderId) => {
    await readJson(await apiFetch(`/api/orders/${encodeURIComponent(orderId)}`, { method: "DELETE" }));
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  // Export to Excel (CSV)
  const exportToExcel = (data, filename = "orders_export") => {
    if (!data || data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Place Order — creates the order on the server, which also computes prices.
  const [lastOrder, setLastOrder] = useState(null);

  const placeOrder = async (orderDetails) => {
    const serverOrder = await readJson(await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: orderDetails.customerName || "Guest",
        tableNumber: orderDetails.tableNumber || tableNumber,
        orderType,
        paymentMethod: orderDetails.paymentMethod,
        items: cart.map((item) => ({
          menuItemId: Number(item.id),
          quantity: item.quantity,
          notes: item.notes || "",
        })),
      }),
    }));

    setOrders((prev) => [serverOrder, ...prev]);
    setLastOrder(serverOrder);
    localStorage.setItem("bite_dash_last_order", serverOrder.id);
    clearCart();
    return serverOrder;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const updated = await readJson(await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    }));
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o)));
  };

  // Menu CRUD (backend-backed)
  const menuBody = (itemData) => ({
    name: itemData.nameEn || itemData.name || "",
    nameEn: itemData.nameEn || "",
    nameId: itemData.nameId || "",
    description: itemData.descriptionEn || "",
    descriptionEn: itemData.descriptionEn || "",
    descriptionId: itemData.descriptionId || "",
    price: Number(itemData.price),
    category: itemData.category,
    image: itemData.image || "",
  });

  const addMenuItem = async (itemData) => {
    const created = await readJson(await apiFetch("/api/menu", {
      method: "POST",
      body: JSON.stringify(menuBody(itemData)),
    }));
    setMenuItems((prev) => [created, ...prev]);
    return created;
  };

  const updateMenuItem = async (id, itemData) => {
    const updated = await readJson(await apiFetch(`/api/menu/${id}`, {
      method: "PUT",
      body: JSON.stringify(menuBody(itemData)),
    }));
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  };

  const deleteMenuItem = async (id) => {
    await readJson(await apiFetch(`/api/menu/${id}`, { method: "DELETE" }));
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleMenuAvailability = async (id) => {
    const current = menuItems.find((item) => item.id === id);
    const updated = await readJson(await apiFetch(`/api/menu/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ available: !(current?.available ?? true) }),
    }));
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const t = translations[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        tableNumber,
        setTableNumber,
        customerName,
        setCustomerName,
        setOrderType,
        orderType,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartNotes,
        clearCart,
        menuItems,
        menuLoading,
        menuError,
        fetchMenu,
        categories: initialCategories,
        orders,
        ordersLoading,
        ordersError,
        fetchOrders,
        adminUser,
        adminAuthLoading,
        adminAuthError,
        loginAdmin,
        logoutAdmin,
        placeOrder,
        updateOrderStatus,
        deleteOrder,
        exportToExcel,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleMenuAvailability,
        lastOrder,
        setLastOrder,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);