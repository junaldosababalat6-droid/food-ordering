// Shared backend base URL. In production (deployed on Render) set this in a
// `.env` file as EXPO_PUBLIC_API_URL. For local testing on a physical phone,
// use your computer's LAN IP (e.g. http://192.168.1.10:3000).
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function fetchMenu() {
  return readJson(await fetch(`${API_URL}/api/menu`));
}

export async function fetchOrders() {
  return readJson(await fetch(`${API_URL}/api/orders`));
}

export async function placeOrder(order) {
  return readJson(await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  }));
}

export async function askAi(payload) {
  return readJson(await fetch(`${API_URL}/api/ai/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }));
}

export async function askAiChat(message) {
  return readJson(await fetch(`${API_URL}/api/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  }));
}

// --- Admin ----------------------------------------------------------------

export async function adminBootstrapStatus() {
  return readJson(await fetch(`${API_URL}/api/admin/bootstrap-status`));
}

export async function adminRegister(username, password) {
  return readJson(await fetch(`${API_URL}/api/admin/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  }));
}

export async function adminLogin(username, password) {
  return readJson(await fetch(`${API_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  }));
}

function adminHeaders(token) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function updateOrderStatus(code, status, token) {
  return readJson(await fetch(`${API_URL}/api/orders/${encodeURIComponent(code)}/status`, {
    method: "PATCH",
    headers: adminHeaders(token),
    body: JSON.stringify({ status }),
  }));
}

export async function deleteOrder(code, token) {
  return readJson(await fetch(`${API_URL}/api/orders/${encodeURIComponent(code)}`, {
    method: "DELETE",
    headers: adminHeaders(token),
  }));
}

export async function setMenuAvailability(id, available, token) {
  return readJson(await fetch(`${API_URL}/api/menu/${id}`, {
    method: "PATCH",
    headers: adminHeaders(token),
    body: JSON.stringify({ available }),
  }));
}

export { API_URL };