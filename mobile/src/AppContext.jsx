import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchMenu, fetchOrders, placeOrder } from "./api";
import { getT } from "./i18n";

const AppContext = createContext();

export const TAX_RATE = 0.1;
export const SERVICE_RATE = 0.05;

export function formatIDR(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export const CATEGORIES = [
  { id: "main-dishes", labelKey: "catMainDishes" },
  { id: "drinks", labelKey: "catDrinks" },
  { id: "snacks", labelKey: "catSnacks" },
  { id: "desserts", labelKey: "catDesserts" },
];

export function AppProvider({ children }) {
  const [language, setLanguage] = useState("id");
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);

  const reloadMenu = async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      setMenu(await fetchMenu());
    } catch (error) {
      setMenuError(error.message || "Could not load the menu.");
    } finally {
      setMenuLoading(false);
    }
  };

  const reloadOrders = async () => {
    setOrdersLoading(true);
    try {
      setOrders(await fetchOrders());
    } catch {
      // Orders are non-critical; ignore load failures here.
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    reloadMenu();
    reloadOrders();
  }, []);

  const addToCart = (item, quantity = 1, notes = "") => {
    setCart((prev) => {
      const index = prev.findIndex((c) => c.id === item.id && c.notes === notes);
      if (index > -1) {
        const next = [...prev];
        next[index] = { ...next[index], quantity: next[index].quantity + quantity };
        return next;
      }
      return [...prev, { ...item, quantity, notes }];
    });
  };

  const updateQuantity = (index, quantity) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    setCart((prev) => prev.map((c, i) => (i === index ? { ...c, quantity } : c)));
  };

  const removeFromCart = (index) => setCart((prev) => prev.filter((_, i) => i !== index));

  const clearCart = () => setCart([]);

  const submitOrder = async (details) => {
    // Prices are computed on the server; we only send the menu item ids.
    const order = await placeOrder({
      customerName: details.customerName,
      tableNumber: details.orderType === "dine-in" ? details.tableNumber : null,
      orderType: details.orderType,
      paymentMethod: details.paymentMethod,
      items: cart.map((i) => ({
        menuItemId: Number(i.id),
        quantity: i.quantity,
        notes: i.notes || "",
      })),
    });
    setOrders((prev) => [order, ...prev]);
    setLastOrder(order);
    clearCart();
    return order;
  };

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const serviceFee = Math.round(subtotal * SERVICE_RATE);
  const grandTotal = subtotal + tax + serviceFee;

  const t = useMemo(() => getT(language), [language]);
  const toggleLanguage = () => setLanguage((prev) => (prev === "id" ? "en" : "id"));

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        menu,
        menuLoading,
        menuError,
        reloadMenu,
        orders,
        ordersLoading,
        reloadOrders,
        cart,
        cartCount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        submitOrder,
        lastOrder,
        subtotal,
        tax,
        serviceFee,
        grandTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}