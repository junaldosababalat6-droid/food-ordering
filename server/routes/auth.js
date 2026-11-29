import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { requireAdmin } from "../middleware.js";

const router = Router();
const jwtSecret = process.env.JWT_SECRET;

function signToken(payload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: "1h" });
}

// --- Admin ---------------------------------------------------------------

router.get("/admin/bootstrap-status", (req, res) => {
  const admin = db.prepare("SELECT id FROM admin_users LIMIT 1").get();
  return res.json({ adminExists: Boolean(admin) });
});

router.post("/admin/register", (req, res, next) => {
  const adminExists = db.prepare("SELECT id FROM admin_users LIMIT 1").get();
  // The first admin can register freely; later ones must be authenticated admins.
  if (adminExists) {
    return requireAdmin(req, res, next);
  }
  return next();
}, async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Admin password must be at least 8 characters." });
    }

    const normalized = username.trim();
    const existing = db.prepare("SELECT id FROM admin_users WHERE username = ?").get(normalized);
    if (existing) {
      return res.status(409).json({ error: "Admin username already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db.prepare("INSERT INTO admin_users (username, password_hash) VALUES (?, ?)")
      .run(normalized, passwordHash);
    return res.status(201).json({ id: Number(result.lastInsertRowid), username: normalized });
  } catch (error) {
    return next(error);
  }
});

router.post("/admin/login", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const admin = db.prepare("SELECT id, username, password_hash FROM admin_users WHERE username = ?")
      .get(username.trim());
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    return res.json({
      token: signToken({ id: admin.id, username: admin.username, role: "admin" }),
      username: admin.username,
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/me", requireAdmin, (req, res) => {
  return res.json({ id: req.admin.id, username: req.admin.username });
});

// --- Customer (used by the Notes feature) ---------------------------------

router.post("/auth/register", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalized = username.trim();
    const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(normalized);
    if (existing) {
      return res.status(409).json({ error: "Username already taken." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
      .run(normalized, passwordHash);
    return res.status(201).json({ id: Number(result.lastInsertRowid), username: normalized });
  } catch (error) {
    return next(error);
  }
});

router.post("/auth/login", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const user = db.prepare("SELECT id, username, password_hash FROM users WHERE username = ?")
      .get(username.trim());
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    return res.json({ token: signToken({ id: user.id, username: user.username, role: "user" }) });
  } catch (error) {
    return next(error);
  }
});

export default router;