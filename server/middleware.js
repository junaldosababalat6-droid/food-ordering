import jwt from "jsonwebtoken";
import db from "./db.js";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("Set JWT_SECRET to a random value at least 32 characters long.");
}

// Verifies a user token (the "customer" account used by the Notes feature).
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.get("Authorization") || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "No token provided." });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const user = db.prepare("SELECT id, username FROM users WHERE id = ?").get(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "Invalid or expired token." });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

// Verifies an admin token (the restaurant dashboard users).
export function requireAdmin(req, res, next) {
  const [scheme, token] = (req.get("Authorization") || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Admin login is required." });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Admin access is required." });
    }

    const admin = db.prepare("SELECT id, username FROM admin_users WHERE id = ?").get(decoded.id);
    if (!admin || admin.username !== decoded.username) {
      return res.status(401).json({ error: "Invalid or expired admin session." });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin session." });
  }
}